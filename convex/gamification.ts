import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { buildWorldSnapshot } from "../src/lib/gamification/catalog";

/**
 * Returns the caller's realm snapshot. Signed-out visitors get null; the public
 * world page shows a clearly labelled showcase for them instead.
 *
 * No wall clock is read here. The client decides whether the stored daily
 * streak is still active using the shared UTC date helpers.
 */
export const myWorld = query({
  args: {},
  handler: async (ctx) => {
    const ownerKey = await getAuthUserId(ctx);
    if (!ownerKey) return null;

    const profile = await ctx.db
      .query("worldProfiles")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .first();

    const unlocks = await ctx.db
      .query("achievements")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .take(200);

    return buildWorldSnapshot(
      {
        totalPoints: profile?.totalPoints ?? 0,
        dailyStreakCurrent: profile?.dailyStreakCurrent ?? 0,
        dailyStreakBest: profile?.dailyStreakBest ?? 0,
        lastDailyDateKey: profile?.lastDailyDateKey ?? null,
        updatedAt: profile?.updatedAt ?? null,
      },
      unlocks,
    );
  },
});
