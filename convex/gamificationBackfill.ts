import { v } from "convex/values";
import { internalMutation, type MutationCtx } from "./_generated/server";
import {
  activeDailyStreak,
  isConsecutiveUtcDays,
  utcDayKeyFromMs,
} from "../src/lib/gamification/dates";
import {
  calculateSolveAward,
  evaluateWorldAchievements,
} from "../src/lib/gamification/scoring";
import type { PointsBreakdown } from "../src/lib/gamification/types";

const MAX_LEGACY_SOLVES = 1000;

interface PlannedAward {
  sourceType: "daily" | "legacy";
  sourceKey: string;
  difficulty: "easy" | "medium" | "hard" | "expert";
  points: number;
  breakdown: PointsBreakdown;
}

interface BackfillResult {
  ownerKey: string;
  skipped: boolean;
  awardedSolves: number;
  points: number;
  dailyStreakCurrent: number;
  dailyStreakBest: number;
  newAchievements: string[];
}

function dailyStreakFromDates(dates: string[], todayKey: string): {
  current: number;
  best: number;
  last: string | null;
} {
  let best = 0;
  let run = 0;
  let last: string | null = null;
  let ending = 0;

  for (const day of dates) {
    if (last && isConsecutiveUtcDays(last, day)) run += 1;
    else run = 1;
    ending = run;
    if (run > best) best = run;
    last = day;
  }

  return {
    current: activeDailyStreak(ending, last, todayKey),
    best: Math.max(best, 0),
    last,
  };
}

async function backfillOwnerCore(
  ctx: MutationCtx,
  ownerKey: string,
  apply: boolean,
  now: number,
): Promise<BackfillResult> {
  const empty: BackfillResult = {
    ownerKey,
    skipped: true,
    awardedSolves: 0,
    points: 0,
    dailyStreakCurrent: 0,
    dailyStreakBest: 0,
    newAchievements: [],
  };

  const existing = await ctx.db
    .query("worldProfiles")
    .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
    .first();
  if (existing) return empty;

  const solves = await ctx.db
    .query("solves")
    .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
    .take(MAX_LEGACY_SOLVES);

  const planned: PlannedAward[] = [];
  const seenDaily = new Set<string>();
  const dailyDates = new Set<string>();
  let totalPoints = 0;

  for (const solve of solves) {
    if (solve.seconds < 2) continue;
    if (solve.mode === "daily") {
      if (!solve.verified || !solve.dateKey) continue;
      dailyDates.add(solve.dateKey);
      if (seenDaily.has(solve.dateKey)) continue;
      seenDaily.add(solve.dateKey);

      const breakdown = calculateSolveAward({
        mode: "daily",
        difficulty: solve.difficulty,
        playableCells: null,
        seconds: solve.seconds,
        hintsUsed: solve.hintsUsed,
        aiUsed: solve.aiUsed,
        isTodayDaily: false,
      });
      planned.push({
        sourceType: "daily",
        sourceKey: solve.dateKey,
        difficulty: solve.difficulty,
        points: breakdown.total,
        breakdown,
      });
      totalPoints += breakdown.total;
      continue;
    }

    if (solve.mode === "custom") {
      const breakdown = calculateSolveAward({
        mode: "legacy",
        difficulty: solve.difficulty,
        playableCells: null,
        seconds: solve.seconds,
        hintsUsed: solve.hintsUsed,
        aiUsed: solve.aiUsed,
      });
      planned.push({
        sourceType: "legacy",
        sourceKey: `solve:${solve._id}`,
        difficulty: solve.difficulty,
        points: breakdown.total,
        breakdown,
      });
      totalPoints += breakdown.total;
    }
  }

  if (planned.length === 0 && dailyDates.size === 0) return empty;

  const todayKey = utcDayKeyFromMs(now);
  const sortedDailyDates = [...dailyDates].sort();
  const streak = dailyStreakFromDates(sortedDailyDates, todayKey);

  const achievementRows = await ctx.db
    .query("achievements")
    .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
    .take(200);
  const unlockedCodes = achievementRows.map((row) => row.code);
  const newAchievements = evaluateWorldAchievements({
    mode: dailyDates.size > 0 ? "daily" : "custom",
    dailyStreakAfter: streak.current,
    dailyStreakBest: streak.best,
    totalPoints,
    unlocked: unlockedCodes,
  });

  if (!apply) {
    return {
      ownerKey,
      skipped: false,
      awardedSolves: planned.length,
      points: totalPoints,
      dailyStreakCurrent: streak.current,
      dailyStreakBest: streak.best,
      newAchievements,
    };
  }

  const profileFields: {
    ownerKey: string;
    totalPoints: number;
    scoredSolves: number;
    dailyStreakCurrent: number;
    dailyStreakBest: number;
    lastDailyDateKey?: string;
    updatedAt: number;
  } = {
    ownerKey,
    totalPoints,
    scoredSolves: planned.length,
    dailyStreakCurrent: streak.current,
    dailyStreakBest: streak.best,
    updatedAt: now,
  };
  if (streak.last) profileFields.lastDailyDateKey = streak.last;

  await ctx.db.insert("worldProfiles", profileFields);

  for (const award of planned) {
    await ctx.db.insert("worldAwards", {
      ownerKey,
      sourceType: award.sourceType,
      sourceKey: award.sourceKey,
      difficulty: award.difficulty,
      points: award.points,
      breakdown: award.breakdown,
      dailyStreakAfter: award.sourceType === "daily" ? streak.current : 0,
      createdAt: now,
    });
  }

  for (const code of newAchievements) {
    await ctx.db.insert("achievements", {
      ownerKey,
      code,
      unlockedAt: now,
    });
  }

  return {
    ownerKey,
    skipped: false,
    awardedSolves: planned.length,
    points: totalPoints,
    dailyStreakCurrent: streak.current,
    dailyStreakBest: streak.best,
    newAchievements,
  };
}

/**
 * Idempotent per-owner backfill from historical solves. Existing world
 * profiles are skipped, so running it again never double-awards.
 */
export const backfillOwner = internalMutation({
  args: { ownerKey: v.string(), apply: v.boolean() },
  handler: async (ctx, args) => {
    return await backfillOwnerCore(ctx, args.ownerKey, args.apply, Date.now());
  },
});

/**
 * Paginated one-time migration runner over userStats. Run with `apply: false`
 * first to inspect counts, then repeat with `apply: true`, passing the returned
 * continueCursor as `cursor` until `isDone` is true.
 */
export const run = internalMutation({
  args: {
    cursor: v.optional(v.string()),
    apply: v.boolean(),
  },
  handler: async (ctx, args) => {
    const page = await ctx.db
      .query("userStats")
      .paginate({ cursor: args.cursor ?? null, numItems: 50 });

    let checked = 0;
    let awardedOwners = 0;
    let skippedOwners = 0;
    let points = 0;
    let solves = 0;
    const newAchievements: string[] = [];
    const now = Date.now();

    for (const stat of page.page) {
      if ((stat.solved ?? 0) <= 0) continue;
      checked += 1;
      const result = await backfillOwnerCore(ctx, stat.ownerKey, args.apply, now);
      if (result.skipped) {
        skippedOwners += 1;
      } else {
        awardedOwners += 1;
        points += result.points;
        solves += result.awardedSolves;
        newAchievements.push(...result.newAchievements);
      }
    }

    return {
      apply: args.apply,
      checked,
      awardedOwners,
      skippedOwners,
      solvedAwards: solves,
      points,
      newAchievements,
      isDone: page.isDone,
      continueCursor: page.continueCursor,
    };
  },
});
