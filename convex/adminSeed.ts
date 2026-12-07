import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { adminEmail } from "./adminGate";

/**
 * Creates (or rotates) the owner account.
 *
 * Run once per deployment via `scripts/seed-admin.mjs`, which generates the
 * password and hashes it with Lucia's Scrypt before calling this.
 *
 * Why the hash is passed in rather than computed here: `@convex-dev/auth`'s
 * `createAccount` hashes inside a nested mutation, and a mutation has a 1s
 * budget. Lucia's Scrypt takes ~0.8s on a cold isolate, so the write reliably
 * blew the limit. Hashing in the CLI script has no such ceiling and produces
 * the identical string that `verifySecret` will check against.
 */

export const findUser = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) =>
        q.eq("provider", "password").eq("providerAccountId", args.email),
      )
      .unique();
    return account?.userId ?? null;
  },
});

export const upsertAccount = internalMutation({
  args: { secretHash: v.string() },
  handler: async (ctx, args) => {
    const email = adminEmail();
    const now = Date.now();

    const existing = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) =>
        q.eq("provider", "password").eq("providerAccountId", email),
      )
      .unique();

    let userId: string;
    let passwordRotated = false;

    if (existing) {
      await ctx.db.patch("authAccounts", existing._id, { secret: args.secretHash });
      userId = existing.userId;
      passwordRotated = true;
    } else {
      userId = await ctx.db.insert("users", { email });
      await ctx.db.insert("authAccounts", {
        userId: userId as never,
        provider: "password",
        providerAccountId: email,
        secret: args.secretHash,
      });
    }

    const appUser = await ctx.db
      .query("appUsers")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", userId))
      .unique();

    if (appUser) {
      await ctx.db.patch("appUsers", appUser._id, {
        role: "admin",
        displayName: appUser.displayName ?? "Admin",
      });
    } else {
      await ctx.db.insert("appUsers", {
        authUserId: userId,
        handle: "kakurosolver",
        displayName: "Admin",
        role: "admin",
        createdAt: now,
      });

      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_auth_user", (q) => q.eq("authUserId", userId))
        .unique();
      if (!profile) {
        await ctx.db.insert("profiles", {
          authUserId: userId,
          handle: "kakurosolver",
          publicOptIn: false,
          badges: [],
        });
      }
    }

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", userId))
      .unique();
    if (!stats) {
      await ctx.db.insert("userStats", {
        ownerKey: userId,
        solved: 0,
        totalSeconds: 0,
        bestSeconds: 0,
        streakCurrent: 0,
        streakBest: 0,
        easy: 0,
        medium: 0,
        hard: 0,
        expert: 0,
        hints: 0,
        aiCalls: 0,
      });
    }

    return { ok: true as const, email, userId, passwordRotated };
  },
});

export const ensureSponsorLink = internalMutation({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("affiliateLinks")
      .withIndex("by_code", (q) => q.eq("code", "sponsor"))
      .unique();
    if (existing) {
      await ctx.db.patch("affiliateLinks", existing._id, { url: args.url });
      return { ok: true as const, created: false };
    }

    await ctx.db.insert("affiliateLinks", {
      code: "sponsor",
      label: "Sponsor page CTA",
      url: args.url,
      placement: "sponsor",
      active: true,
      createdAt: Date.now(),
    });
    return { ok: true as const, created: true };
  },
});

export const seed = internalAction({
  args: {
    secretHash: v.string(),
    sponsorUrl: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{
    ok: true;
    email: string;
    userId: string;
    passwordRotated: boolean;
  }> => {
    const result: {
      ok: true;
      email: string;
      userId: string;
      passwordRotated: boolean;
    } = await ctx.runMutation(internal.adminSeed.upsertAccount, {
      secretHash: args.secretHash,
    });

    if (args.sponsorUrl) {
      await ctx.runMutation(internal.adminSeed.ensureSponsorLink, {
        url: args.sponsorUrl,
      });
    }

    return result;
  },
});
