import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { adminEmail, currentEmail, requireAdmin, syncAdminRole } from "./adminGate";

/**
 * Everything the owner dashboard reads or writes.
 *
 * Every function starts with `requireAdmin`, which compares the verified
 * identity email. There is no client-side trust anywhere in this file: the
 * page gate is presentation only.
 */

const DAY = 24 * 60 * 60 * 1000;

const RANGE = v.union(v.literal(7), v.literal(30), v.literal(90));

const LINK_CODE = /^[a-z0-9-]{2,32}$/;
const MAX_LABEL = 80;

function dayKeyOf(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Inclusive list of day keys ending today, so the chart has no gaps. */
function dayWindow(days: number, now = Date.now()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) keys.push(dayKeyOf(now - i * DAY));
  return keys;
}

/** RFC 4180: quote when the value contains a delimiter, quote or newline. */
function csvCell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return "";
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvRow(cells: (string | number | undefined | null)[]): string {
  return cells.map(csvCell).join(",");
}

function validHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Presentation gate. Returns whether this caller owns the dashboard, and the
 * verified email so the page can show which account is being refused.
 */
export const whoami = query({
  args: {},
  handler: async (ctx) => {
    const account = await currentEmail(ctx);
    return {
      isAdmin: account?.email === adminEmail(),
      email: account?.email ?? null,
      signedIn: Boolean(account),
    };
  },
});

export const overview = query({
  args: { days: RANGE },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const now = Date.now();
    const since = now - args.days * DAY;
    const window = dayWindow(args.days, now);

    const views = await ctx.db
      .query("usageEvents")
      .withIndex("by_kind", (q) => q.eq("kind", "pageview").gt("createdAt", since))
      .collect();

    const clicks = await ctx.db
      .query("affiliateClicks")
      .withIndex("by_created", (q) => q.gt("createdAt", since))
      .collect();

    const leads = await ctx.db
      .query("leads")
      .withIndex("by_created", (q) => q.gt("createdAt", since))
      .collect();

    const links = await ctx.db.query("affiliateLinks").collect();
    const placements = await ctx.db.query("placements").collect();

    const byDay = new Map(
      window.map((dayKey) => [dayKey, { dayKey, views: 0, clicks: 0, leads: 0 }]),
    );
    for (const view of views) {
      const bucket = byDay.get(dayKeyOf(view.createdAt));
      if (bucket) bucket.views += 1;
    }
    for (const click of clicks) {
      const bucket = byDay.get(click.dayKey);
      if (bucket) bucket.clicks += 1;
    }
    for (const lead of leads) {
      const bucket = byDay.get(dayKeyOf(lead.createdAt));
      if (bucket) bucket.leads += 1;
    }

    const linkByCode = new Map(links.map((link) => [link.code, link]));
    const clickCounts = new Map<string, number>();
    for (const click of clicks) {
      clickCounts.set(click.code, (clickCounts.get(click.code) ?? 0) + 1);
    }

    const pathCounts = new Map<string, number>();
    for (const view of views) {
      if (!view.path) continue;
      pathCounts.set(view.path, (pathCounts.get(view.path) ?? 0) + 1);
    }

    const countryCounts = new Map<string, number>();
    for (const click of clicks) {
      if (!click.country) continue;
      countryCounts.set(click.country, (countryCounts.get(click.country) ?? 0) + 1);
    }

    const ranked = <T extends string>(counts: Map<T, number>, limit: number) =>
      [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([key, count]) => ({ key, count }));

    const activePlacements = placements.filter((p) => p.status === "live");

    return {
      range: { days: args.days, since, until: now },
      totals: {
        pageViews: views.length,
        clicks: clicks.length,
        leads: leads.length,
        clickThroughPermille:
          views.length > 0 ? Math.round((clicks.length / views.length) * 1000) : 0,
        mrrCents: activePlacements.reduce((sum, p) => sum + (p.monthlyCents ?? 0), 0),
        activePlacements: activePlacements.length,
      },
      series: window.map((dayKey) => byDay.get(dayKey)!),
      topLinks: ranked(clickCounts, 10).map(({ key, count }) => ({
        code: key,
        label: linkByCode.get(key)?.label ?? key,
        url: linkByCode.get(key)?.url ?? null,
        clicks: count,
      })),
      topPaths: ranked(pathCounts, 10).map(({ key, count }) => ({ path: key, views: count })),
      topCountries: ranked(countryCounts, 8).map(({ key, count }) => ({ country: key, clicks: count })),
      recentClicks: clicks
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 15)
        .map((click) => ({
          id: click._id,
          code: click.code,
          label: linkByCode.get(click.code)?.label ?? click.code,
          locale: click.locale ?? null,
          country: click.country ?? null,
          createdAt: click.createdAt,
        })),
      recentLeads: leads
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 15)
        .map((lead) => ({
          id: lead._id,
          email: lead.email,
          source: lead.source,
          locale: lead.locale ?? null,
          createdAt: lead.createdAt,
        })),
    };
  },
});

// ---------------------------------------------------------------- links ---

export const listLinks = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const links = await ctx.db.query("affiliateLinks").withIndex("by_created").collect();
    return links.reverse();
  },
});

export const createLink = mutation({
  args: {
    code: v.string(),
    label: v.string(),
    url: v.string(),
    placement: v.union(
      v.literal("sponsor"),
      v.literal("article"),
      v.literal("featured"),
      v.literal("other"),
    ),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    await syncAdminRole(ctx, admin.authUserId);

    const code = args.code.trim().toLowerCase();
    if (!LINK_CODE.test(code)) return { ok: false as const, error: "bad_code" as const };
    if (!validHttpUrl(args.url)) return { ok: false as const, error: "bad_url" as const };

    const existing = await ctx.db
      .query("affiliateLinks")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    if (existing) return { ok: false as const, error: "duplicate" as const };

    await ctx.db.insert("affiliateLinks", {
      code,
      label: args.label.trim().slice(0, MAX_LABEL) || code,
      url: args.url.trim(),
      placement: args.placement,
      active: true,
      createdAt: Date.now(),
    });

    return { ok: true as const, code };
  },
});

export const updateLink = mutation({
  args: {
    id: v.id("affiliateLinks"),
    label: v.optional(v.string()),
    url: v.optional(v.string()),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const link = await ctx.db.get("affiliateLinks", args.id);
    if (!link) return { ok: false as const, error: "missing" as const };
    if (args.url !== undefined && !validHttpUrl(args.url)) {
      return { ok: false as const, error: "bad_url" as const };
    }

    await ctx.db.patch("affiliateLinks", args.id, {
      ...(args.label !== undefined
        ? { label: args.label.trim().slice(0, MAX_LABEL) || link.code }
        : {}),
      ...(args.url !== undefined ? { url: args.url.trim() } : {}),
      ...(args.active !== undefined ? { active: args.active } : {}),
    });

    return { ok: true as const };
  },
});

export const deleteLink = mutation({
  args: { id: v.id("affiliateLinks") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const link = await ctx.db.get("affiliateLinks", args.id);
    if (!link) return { ok: false as const, error: "missing" as const };
    await ctx.db.delete("affiliateLinks", args.id);
    return { ok: true as const };
  },
});

// ----------------------------------------------------------- placements ---

export const listPlacements = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("placements").withIndex("by_created").collect();
    return rows.reverse();
  },
});

export const createPlacement = mutation({
  args: {
    name: v.string(),
    kind: v.union(
      v.literal("sponsor"),
      v.literal("featured"),
      v.literal("newsletter"),
      v.literal("other"),
    ),
    slot: v.string(),
    linkCode: v.optional(v.string()),
    status: v.union(v.literal("draft"), v.literal("live"), v.literal("ended")),
    monthlyCents: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    await syncAdminRole(ctx, admin.authUserId);

    const name = args.name.trim().slice(0, MAX_LABEL);
    if (!name) return { ok: false as const, error: "bad_name" as const };

    const linkCode = args.linkCode?.trim().toLowerCase() || undefined;
    if (linkCode && !LINK_CODE.test(linkCode)) {
      return { ok: false as const, error: "bad_code" as const };
    }
    if (args.monthlyCents !== undefined && args.monthlyCents < 0) {
      return { ok: false as const, error: "bad_amount" as const };
    }

    await ctx.db.insert("placements", {
      name,
      kind: args.kind,
      slot: args.slot.trim().slice(0, MAX_LABEL) || "Unassigned",
      linkCode,
      status: args.status,
      monthlyCents: args.monthlyCents,
      createdAt: Date.now(),
    });

    return { ok: true as const };
  },
});

export const updatePlacement = mutation({
  args: {
    id: v.id("placements"),
    status: v.optional(v.union(v.literal("draft"), v.literal("live"), v.literal("ended"))),
    monthlyCents: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const placement = await ctx.db.get("placements", args.id);
    if (!placement) return { ok: false as const, error: "missing" as const };
    if (args.monthlyCents !== undefined && args.monthlyCents < 0) {
      return { ok: false as const, error: "bad_amount" as const };
    }

    await ctx.db.patch("placements", args.id, {
      ...(args.status !== undefined ? { status: args.status } : {}),
      ...(args.monthlyCents !== undefined ? { monthlyCents: args.monthlyCents } : {}),
      ...(args.notes !== undefined ? { notes: args.notes.slice(0, 500) } : {}),
    });

    return { ok: true as const };
  },
});

export const deletePlacement = mutation({
  args: { id: v.id("placements") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const placement = await ctx.db.get("placements", args.id);
    if (!placement) return { ok: false as const, error: "missing" as const };
    await ctx.db.delete("placements", args.id);
    return { ok: true as const };
  },
});

// ---------------------------------------------------------------- leads ---

export const listLeads = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const limit = Math.min(Math.max(args.limit ?? 100, 1), 200);
    const rows = await ctx.db
      .query("leads")
      .withIndex("by_created")
      .order("desc")
      .take(limit);
    return rows;
  },
});

// ------------------------------------------------------------------ csv ---

/**
 * CSV is generated server-side so the dashboard never needs a public export
 * route. The client turns the string into a Blob and downloads it.
 */
export const exportCsv = query({
  args: {
    kind: v.union(v.literal("clicks"), v.literal("leads"), v.literal("placements")),
    days: RANGE,
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const now = Date.now();
    const since = now - args.days * DAY;
    const stamp = dayKeyOf(now);

    if (args.kind === "clicks") {
      const [clicks, links] = await Promise.all([
        ctx.db
          .query("affiliateClicks")
          .withIndex("by_created", (q) => q.gt("createdAt", since))
          .collect(),
        ctx.db.query("affiliateLinks").collect(),
      ]);
      const linkByCode = new Map(links.map((link) => [link.code, link]));

      const rows = [
        csvRow(["clicked_at", "day", "code", "label", "destination", "locale", "country", "referrer", "path"]),
        ...clicks
          .sort((a, b) => b.createdAt - a.createdAt)
          .map((click) =>
            csvRow([
              new Date(click.createdAt).toISOString(),
              click.dayKey,
              click.code,
              linkByCode.get(click.code)?.label ?? "",
              linkByCode.get(click.code)?.url ?? "",
              click.locale,
              click.country,
              click.referrer,
              click.path,
            ]),
          ),
      ];

      return {
        filename: `affiliate-clicks-${stamp}-${args.days}d.csv`,
        csv: rows.join("\r\n"),
        rows: clicks.length,
      };
    }

    if (args.kind === "leads") {
      const leads = await ctx.db
        .query("leads")
        .withIndex("by_created", (q) => q.gt("createdAt", since))
        .collect();

      const rows = [
        csvRow(["captured_at", "email", "source", "locale", "path"]),
        ...leads
          .sort((a, b) => b.createdAt - a.createdAt)
          .map((lead) =>
            csvRow([
              new Date(lead.createdAt).toISOString(),
              lead.email,
              lead.source,
              lead.locale,
              lead.path,
            ]),
          ),
      ];

      return {
        filename: `leads-${stamp}-${args.days}d.csv`,
        csv: rows.join("\r\n"),
        rows: leads.length,
      };
    }

    const placements = await ctx.db.query("placements").collect();
    const rows = [
      csvRow([
        "name",
        "kind",
        "slot",
        "status",
        "monthly_usd",
        "annualised_usd",
        "link_code",
        "created_at",
        "notes",
      ]),
      ...placements
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((placement) =>
          csvRow([
            placement.name,
            placement.kind,
            placement.slot,
            placement.status,
            ((placement.monthlyCents ?? 0) / 100).toFixed(2),
            (((placement.monthlyCents ?? 0) * 12) / 100).toFixed(2),
            placement.linkCode,
            new Date(placement.createdAt).toISOString(),
            placement.notes,
          ]),
        ),
    ];

    return {
      filename: `placements-${stamp}.csv`,
      csv: rows.join("\r\n"),
      rows: placements.length,
    };
  },
});
