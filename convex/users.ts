import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { getAuthUserId } from "@convex-dev/auth/server";

export async function currentAuthId(ctx: QueryCtx | MutationCtx): Promise<string | null> {
  const id = await getAuthUserId(ctx);
  return id ?? null;
}

export async function requireAuthId(ctx: QueryCtx | MutationCtx): Promise<string> {
  const id = await getAuthUserId(ctx);
  if (!id) throw new Error("NOT_SIGNED_IN");
  return id;
}

export async function getAppUser(ctx: QueryCtx | MutationCtx, authUserId: string) {
  return await ctx.db
    .query("appUsers")
    .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
    .unique();
}

export async function ensureAppUser(ctx: MutationCtx, authUserId: string) {
  const existing = await getAppUser(ctx, authUserId);
  if (existing) return existing;

  const identity = await ctx.auth.getUserIdentity();
  const authUser = await ctx.db.get("users", authUserId as Id<"users">);
  const raw = identity?.email ?? authUser?.email ?? authUserId.slice(0, 12);
  let base = raw.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  if (base.length < 3) base = `solver-${authUserId.slice(0, 8)}`;

  // Handles are unique in the index, so disambiguate rather than collide.
  let handle = base;
  let suffix = 1;
  while (
    await ctx.db
      .query("appUsers")
      .withIndex("by_handle", (q) => q.eq("handle", handle))
      .unique()
  ) {
    handle = `${base}${suffix++}`;
    if (suffix > 50) throw new Error("HANDLE_COLLISION");
  }

  const now = Date.now();
  // The local part of the email makes a friendlier first name than the
  // sanitised handle, which may carry a numeric suffix.
  const emailLocal = base.includes("@") ? base.split("@")[0] : base;
  const userId = await ctx.db.insert("appUsers", {
    authUserId,
    handle,
    displayName: emailLocal,
    role: "user",
    createdAt: now,
  });

  await ctx.db.insert("profiles", {
    authUserId,
    handle,
    publicOptIn: false,
    badges: [],
  });

  await ctx.db.insert("entitlements", {
    authUserId,
    tier: "free",
    updatedAt: now,
  });

  await ctx.db.insert("userStats", {
    ownerKey: authUserId,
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

  const created = await ctx.db.get("appUsers", userId);
  if (!created) throw new Error("USER_CREATE_FAILED");
  return created;
}

export async function isPremium(ctx: QueryCtx | MutationCtx, authUserId: string) {
  const entitlement = await ctx.db
    .query("entitlements")
    .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
    .unique();
  if (!entitlement || entitlement.tier !== "premium") return false;
  if (entitlement.expiresAt != null && entitlement.expiresAt < Date.now()) return false;
  return true;
}

export const me = query({
  args: {},
  handler: async (ctx) => {
    const authUserId = await currentAuthId(ctx);
    if (!authUserId) return null;

    const identity = await ctx.auth.getUserIdentity();
    const user = await getAppUser(ctx, authUserId);
    const premium = await isPremium(ctx, authUserId);

    return {
      authUserId,
      email: identity?.email ?? null,
      handle: user?.handle ?? null,
      displayName: user?.displayName ?? user?.handle ?? null,
      role: user?.role ?? "user",
      tier: premium ? ("premium" as const) : ("free" as const),
    };
  },
});

export const bootstrap = mutation({
  args: {},
  handler: async (ctx) => {
    // Returns a status rather than throwing when the token has not attached
    // yet: signIn() can resolve before the Convex client re-authenticates, and
    // the caller retries. Throwing here would log a spurious server error.
    const authUserId = await currentAuthId(ctx);
    if (!authUserId) return { ok: false as const, reason: "not-authenticated" as const };

    const existing = await getAppUser(ctx, authUserId);
    if (existing) return { ok: true as const, handle: existing.handle };

    const user = await ensureAppUser(ctx, authUserId);
    return { ok: true as const, handle: user.handle };
  },
});

export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    publicOptIn: v.optional(v.boolean()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const authUserId = await requireAuthId(ctx);
    await ensureAppUser(ctx, authUserId);

    if (args.displayName !== undefined) {
      const user = await getAppUser(ctx, authUserId);
      if (user) {
        await ctx.db.patch("appUsers", user._id, {
          displayName: args.displayName.trim().slice(0, 40),
        });
      }
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
      .unique();

    if (profile) {
      await ctx.db.patch("profiles", profile._id, {
        ...(args.publicOptIn !== undefined ? { publicOptIn: args.publicOptIn } : {}),
        ...(args.bio !== undefined ? { bio: args.bio.slice(0, 280) } : {}),
      });
    }
  },
});

export const publicProfile = query({
  args: { handle: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("appUsers")
      .withIndex("by_handle", (q) => q.eq("handle", args.handle.toLowerCase()))
      .unique();
    if (!user) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", user.authUserId))
      .unique();
    if (!profile?.publicOptIn) return null;

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", user.authUserId))
      .unique();

    return {
      handle: profile.handle,
      displayName: user.displayName ?? profile.handle,
      bio: profile.bio ?? null,
      badges: profile.badges,
      stats: stats
        ? {
            solved: stats.solved,
            bestSeconds: stats.bestSeconds,
            streakBest: stats.streakBest,
          }
        : null,
    };
  },
});

export const setRecoveryCode = mutation({
  args: { codeHash: v.string() },
  handler: async (ctx, args) => {
    const authUserId = await requireAuthId(ctx);
    const user = await ensureAppUser(ctx, authUserId);
    await ctx.db.patch("appUsers", user._id, { recoveryCodeHash: args.codeHash });
  },
});
