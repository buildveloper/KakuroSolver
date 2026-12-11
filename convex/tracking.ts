import { v } from "convex/values";
import { mutation, internalMutation } from "./_generated/server";

/**
 * Public write path for monetization proof.
 *
 * Nothing here identifies a person: no cookies, no IP, no user agent. A page
 * view is a path plus a locale, a click is a link code plus a day, and a lead
 * is an address the visitor chose to type. That is deliberate — the numbers
 * only have to survive a buyer's scrutiny, and stored IPs would not.
 */

/** Same shape as stats.ts so a day boundary means the same thing everywhere. */
function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

const MAX_PATH = 300;
const MAX_LOCALE = 16;
const MAX_CODE = 64;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mirrors the flood guards in feedback.ts: guests have no identity to rate
// limit against, so the only defence is a site-wide window.
const VIEW_FLOOD_WINDOW_MS = 60 * 1000;
const VIEW_FLOOD_MAX_PER_MINUTE = 300;
const LEAD_FLOOD_WINDOW_MS = 60 * 1000;
const LEAD_FLOOD_MAX_PER_MINUTE = 20;
const LEAD_RATE_WINDOW_MS = 60 * 60 * 1000;
const LEAD_RATE_MAX_PER_HOUR = 5;

/** Trimmed, must be a site path, and capped before it ever reaches the db. */
function cleanPath(value: string): string | null {
  const path = value.trim();
  if (!path.startsWith("/") || path.length > MAX_PATH) return null;
  return path;
}

/**
 * Records a page view. Best effort by design: the client fires and forgets,
 * and a dropped view is preferable to an error the visitor would see.
 */
export const pageView = mutation({
  args: {
    path: v.string(),
    locale: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const path = cleanPath(args.path);
    if (!path) return { ok: false as const };

    const now = Date.now();

    const recent = await ctx.db
      .query("usageEvents")
      .withIndex("by_kind", (q) => q.eq("kind", "pageview").gt("createdAt", now - VIEW_FLOOD_WINDOW_MS))
      .take(VIEW_FLOOD_MAX_PER_MINUTE + 1);
    if (recent.length > VIEW_FLOOD_MAX_PER_MINUTE) return { ok: false as const };

    await ctx.db.insert("usageEvents", {
      kind: "pageview",
      path,
      locale: args.locale?.trim().slice(0, MAX_LOCALE) || undefined,
      createdAt: now,
    });

    return { ok: true as const };
  },
});

/**
 * Records a click on the voluntary support link. One event kind only: this is
 * not a general-purpose tracker, and it stores no identifier beyond the page
 * the visitor was already on.
 */
export const supportClick = mutation({
  args: {
    placement: v.union(
      v.literal("inline"),
      v.literal("card"),
      v.literal("footer"),
      v.literal("tab"),
    ),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const recent = await ctx.db
      .query("usageEvents")
      .withIndex("by_kind", (q) =>
        q.eq("kind", "support_click").gt("createdAt", now - VIEW_FLOOD_WINDOW_MS),
      )
      .take(VIEW_FLOOD_MAX_PER_MINUTE + 1);
    if (recent.length > VIEW_FLOOD_MAX_PER_MINUTE) return { ok: false as const };

    const path = args.path ? cleanPath(args.path) : null;

    await ctx.db.insert("usageEvents", {
      kind: "support_click",
      path: path ?? undefined,
      locale: args.locale?.trim().slice(0, MAX_LOCALE) || undefined,
      createdAt: now,
    });

    return { ok: true as const };
  },
});

/**
 * Email capture. Idempotent on the address so a visitor who submits twice is
 * one lead, not two, and a buyer sees real people rather than form submissions.
 */
export const subscribe = mutation({
  args: {
    email: v.string(),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
    source: v.optional(
      v.union(v.literal("footer"), v.literal("feedback"), v.literal("sponsor")),
    ),
  },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (!EMAIL.test(email) || email.length > 200) {
      return { ok: false as const, error: "bad_email" as const };
    }

    const existing = await ctx.db
      .query("leads")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) return { ok: true as const, duplicate: true as const };

    const now = Date.now();

    const lastMinute = await ctx.db
      .query("leads")
      .withIndex("by_created", (q) => q.gt("createdAt", now - LEAD_FLOOD_WINDOW_MS))
      .take(LEAD_FLOOD_MAX_PER_MINUTE + 1);
    if (lastMinute.length > LEAD_FLOOD_MAX_PER_MINUTE) {
      return { ok: false as const, error: "rate_limited" as const };
    }

    const recentForEmail = await ctx.db
      .query("leads")
      .withIndex("by_created", (q) => q.gt("createdAt", now - LEAD_RATE_WINDOW_MS))
      .take(LEAD_FLOOD_MAX_PER_MINUTE * LEAD_RATE_MAX_PER_HOUR);
    const perEmail = recentForEmail.filter((row) => row.email === email).length;
    if (perEmail >= LEAD_RATE_MAX_PER_HOUR) {
      return { ok: false as const, error: "rate_limited" as const };
    }

    const path = args.path ? cleanPath(args.path) : null;

    await ctx.db.insert("leads", {
      email,
      source: args.source ?? "footer",
      locale: args.locale?.trim().slice(0, MAX_LOCALE) || undefined,
      path: path ?? undefined,
      createdAt: now,
    });

    return { ok: true as const };
  },
});

/**
 * Called by the `/go/:code` HTTP route. Returns the destination so the route
 * can redirect, or null when the code is unknown or switched off.
 */
export const recordClick = internalMutation({
  args: {
    code: v.string(),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
    referrer: v.optional(v.string()),
    country: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toLowerCase().slice(0, MAX_CODE);
    if (!code) return null;

    const link = await ctx.db
      .query("affiliateLinks")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    if (!link || !link.active) return null;

    const now = Date.now();
    const path = args.path ? cleanPath(args.path) : null;

    await ctx.db.insert("affiliateClicks", {
      code,
      locale: args.locale?.trim().slice(0, MAX_LOCALE) || undefined,
      path: path ?? undefined,
      referrer: args.referrer?.slice(0, MAX_PATH) || undefined,
      country: args.country?.trim().toUpperCase().slice(0, 2) || undefined,
      dayKey: dayKey(),
      createdAt: now,
    });

    return { url: link.url, label: link.label };
  },
});
