import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

const KIND = v.union(
  v.literal("bug"),
  v.literal("idea"),
  v.literal("content"),
  v.literal("other"),
);

const MAX_MESSAGE = 2000;
const MAX_EMAIL = 200;
const MAX_PAGE = 300;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX_PER_HOUR = 5;
const FLOOD_WINDOW_MS = 60 * 1000;
const FLOOD_MAX_PER_MINUTE = 20;

/**
 * Accepts feedback from anyone, signed in or not. Guests are rate limited by
 * hashed IP+user-agent in http.ts before reaching this, so the per-owner check
 * here only needs to cover signed-in accounts.
 */
export const submit = mutation({
  args: {
    kind: KIND,
    message: v.string(),
    email: v.optional(v.string()),
    page: v.string(),
    locale: v.string(),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);

    const message = args.message.trim();
    if (message.length < 10) {
      return { ok: false as const, error: "too_short" as const };
    }
    if (message.length > MAX_MESSAGE) {
      return { ok: false as const, error: "too_long" as const };
    }

    const email = args.email?.trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false as const, error: "bad_email" as const };
    }

    const now = Date.now();

    // Site-wide flood guard. Guests have no identity to rate limit against, so
    // without this a script could fill the table from one browser.
    const lastMinute = await ctx.db
      .query("siteFeedback")
      .withIndex("by_created", (q) => q.gt("createdAt", now - FLOOD_WINDOW_MS))
      .take(FLOOD_MAX_PER_MINUTE + 1);
    if (lastMinute.length > FLOOD_MAX_PER_MINUTE) {
      return { ok: false as const, error: "rate_limited" as const };
    }

    if (authUserId) {
      const recent = await ctx.db
        .query("siteFeedback")
        .withIndex("by_owner_created", (q) =>
          q.eq("ownerKey", authUserId).gt("createdAt", now - RATE_WINDOW_MS),
        )
        .collect();
      if (recent.length >= RATE_MAX_PER_HOUR) {
        return { ok: false as const, error: "rate_limited" as const };
      }
    }

    await ctx.db.insert("siteFeedback", {
      ownerKey: authUserId ?? undefined,
      kind: args.kind,
      message,
      email: email?.slice(0, MAX_EMAIL),
      page: args.page.slice(0, MAX_PAGE),
      locale: args.locale.slice(0, 16),
      status: "new",
      createdAt: now,
    });

    // A feedback email is also a contactable lead. Deduped by address so the
    // same person writing twice is one lead, not two.
    if (email) {
      const stored = email.slice(0, MAX_EMAIL);
      const existing = await ctx.db
        .query("leads")
        .withIndex("by_email", (q) => q.eq("email", stored))
        .unique();
      if (!existing) {
        await ctx.db.insert("leads", {
          email: stored,
          source: "feedback",
          locale: args.locale.slice(0, 16),
          path: args.page.slice(0, MAX_PAGE),
          createdAt: now,
        });
      }
    }

    return { ok: true as const };
  },
});
