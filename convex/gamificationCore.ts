import type { MutationCtx } from "./_generated/server";
import type { Difficulty } from "../src/lib/kakuro/types";
import {
  buildWorldSnapshot,
  computeLevel,
  newlyPoweredBuildings,
} from "../src/lib/gamification/catalog";
import {
  isConsecutiveUtcDays,
  utcDayKeyFromMs,
} from "../src/lib/gamification/dates";
import {
  calculateSolveAward,
  evaluateWorldAchievements,
} from "../src/lib/gamification/scoring";
import type {
  WorldAwardReceipt,
  WorldAwardSource,
  WorldSnapshot,
} from "../src/lib/gamification/types";

export interface ApplyWorldAwardInput {
  ownerKey: string;
  source: WorldAwardSource;
  sourceKey: string;
  mode: "custom" | "daily" | "practice" | "legacy";
  difficulty: Difficulty;
  playableCells: number | null;
  seconds: number;
  hintsUsed: number;
  aiUsed: number;
  dateKey?: string;
  now: number;
  todayKey: string;
}

function snapshotFor(
  profile:
    | {
        totalPoints: number;
        dailyStreakCurrent: number;
        dailyStreakBest: number;
        lastDailyDateKey?: string;
        updatedAt: number;
      }
    | null
    | undefined,
  unlocks: readonly { code: string; unlockedAt: number }[],
): WorldSnapshot {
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
}

function skipped(
  reason: Extract<WorldAwardReceipt, { awarded: false }>["reason"],
  snapshot?: WorldSnapshot,
): WorldAwardReceipt {
  return {
    awarded: false,
    reason,
    ...(snapshot ? { snapshot } : {}),
    newBuildingIds: [],
    newAchievementCodes: [],
  };
}

export async function applyWorldAward(
  ctx: MutationCtx,
  input: ApplyWorldAwardInput,
): Promise<WorldAwardReceipt> {
  if (!input.sourceKey) return skipped("skipped");

  const existingAward = await ctx.db
    .query("worldAwards")
    .withIndex("by_owner_source", (q) =>
      q
        .eq("ownerKey", input.ownerKey)
        .eq("sourceType", input.source)
        .eq("sourceKey", input.sourceKey),
    )
    .first();

  const profile = await ctx.db
    .query("worldProfiles")
    .withIndex("by_owner", (q) => q.eq("ownerKey", input.ownerKey))
    .first();

  const achievementRows = await ctx.db
    .query("achievements")
    .withIndex("by_owner", (q) => q.eq("ownerKey", input.ownerKey))
    .take(200);

  if (existingAward) {
    return skipped(
      "already-claimed",
      snapshotFor(profile, achievementRows),
    );
  }

  const previousPoints = profile?.totalPoints ?? 0;
  const previousDailyCurrent = profile?.dailyStreakCurrent ?? 0;
  const previousDailyBest = profile?.dailyStreakBest ?? 0;
  const previousLastDaily = profile?.lastDailyDateKey;

  const isTodayDaily =
    input.mode === "daily" && input.dateKey != null && input.dateKey === input.todayKey;

  let nextDailyCurrent = previousDailyCurrent;
  let nextLastDaily = previousLastDaily;

  if (isTodayDaily && input.dateKey) {
    nextLastDaily = input.dateKey;
    if (previousLastDaily === input.dateKey) {
      nextDailyCurrent = Math.max(1, previousDailyCurrent);
    } else if (isConsecutiveUtcDays(previousLastDaily, input.dateKey)) {
      nextDailyCurrent = previousDailyCurrent + 1;
    } else {
      nextDailyCurrent = 1;
    }
  }

  const nextDailyBest = Math.max(previousDailyBest, nextDailyCurrent);
  const seconds = Math.max(2, Math.round(input.seconds));

  const breakdown = calculateSolveAward({
    mode: input.mode,
    difficulty: input.difficulty,
    playableCells: input.playableCells,
    seconds,
    hintsUsed: input.hintsUsed,
    aiUsed: input.aiUsed,
    isTodayDaily,
    dailyStreakAfter: nextDailyCurrent,
  });

  const nextPoints = previousPoints + breakdown.total;
  const nextScoredSolves = (profile?.scoredSolves ?? 0) + 1;
  const previousLevel = computeLevel(previousPoints).level;
  const nextLevel = computeLevel(nextPoints).level;

  const profileUpdate: {
    totalPoints: number;
    scoredSolves: number;
    dailyStreakCurrent: number;
    dailyStreakBest: number;
    lastDailyDateKey?: string;
    updatedAt: number;
  } = {
    totalPoints: nextPoints,
    scoredSolves: nextScoredSolves,
    dailyStreakCurrent: nextDailyCurrent,
    dailyStreakBest: nextDailyBest,
    updatedAt: input.now,
  };
  if (nextLastDaily) profileUpdate.lastDailyDateKey = nextLastDaily;

  if (profile) {
    await ctx.db.patch("worldProfiles", profile._id, profileUpdate);
  } else {
    await ctx.db.insert("worldProfiles", {
      ownerKey: input.ownerKey,
      ...profileUpdate,
    });
  }

  await ctx.db.insert("worldAwards", {
    ownerKey: input.ownerKey,
    sourceType: input.source,
    sourceKey: input.sourceKey,
    difficulty: input.difficulty,
    points: breakdown.total,
    breakdown,
    dailyStreakAfter: nextDailyCurrent,
    createdAt: input.now,
  });

  const unlockedCodes = achievementRows.map((row) => row.code);
  const newAchievementCodes = evaluateWorldAchievements({
    mode: input.mode === "legacy" ? "custom" : input.mode,
    dailyStreakAfter: nextDailyCurrent,
    dailyStreakBest: nextDailyBest,
    totalPoints: nextPoints,
    unlocked: unlockedCodes,
  });

  const unlockRecords: { code: string; unlockedAt: number }[] = achievementRows.map(
    (row) => ({ code: row.code, unlockedAt: row.unlockedAt }),
  );
  for (const code of newAchievementCodes) {
    await ctx.db.insert("achievements", {
      ownerKey: input.ownerKey,
      code,
      unlockedAt: input.now,
    });
    unlockRecords.push({ code, unlockedAt: input.now });
  }

  const snapshot = buildWorldSnapshot(
    {
      totalPoints: nextPoints,
      dailyStreakCurrent: nextDailyCurrent,
      dailyStreakBest: nextDailyBest,
      lastDailyDateKey: nextLastDaily ?? null,
      updatedAt: input.now,
    },
    unlockRecords,
  );

  return {
    awarded: true,
    pointsEarned: breakdown.total,
    breakdown,
    snapshot,
    newBuildingIds: newlyPoweredBuildings(previousPoints, nextPoints),
    newAchievementCodes,
    previousLevel,
    newLevel: nextLevel,
    source: input.source,
  };
}

/** Exposed for the backfill path so both share the same UTC key. */
export function todayKeyFor(now: number): string {
  return utcDayKeyFromMs(now);
}

