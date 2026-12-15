import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ensureAppUser, requireAuthId } from "./users";
import { matchesSolution } from "../src/lib/kakuro/verify";
import { inspectEncodedGrid } from "../src/lib/gamification/grid-insight";
import { applyWorldAward } from "./gamificationCore";
import type { WorldAwardReceipt } from "../src/lib/gamification/types";

const difficulty = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard"),
  v.literal("expert"),
);

/**
 * A storage ceiling, not a plan limit. Everything on the site is free; this
 * only stops a single account from filling the deployment.
 */
const MAX_SAVES = 100;

function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function periodKeys(now = new Date()) {
  const week = new Date(now);
  const day = now.getUTCDay() || 7;
  week.setUTCDate(now.getUTCDate() - day + 1);
  return {
    day: dayKey(now),
    week: `w:${dayKey(week)}`,
    month: `m:${now.toISOString().slice(0, 7)}`,
    allTime: "all",
  };
}

export const recordSolve = mutation({
  args: {
    mode: v.union(v.literal("custom"), v.literal("daily"), v.literal("practice")),
    difficulty,
    width: v.number(),
    height: v.number(),
    seconds: v.number(),
    steps: v.number(),
    hintsUsed: v.number(),
    aiUsed: v.number(),
    grid: v.string(),
    /**
     * The digits the player filled, row-major over white cells. A daily solve is
     * scored against the stored solution, so taking a time from the board
     * requires actually submitting the answer.
     */
    values: v.optional(v.array(v.number())),
    dateKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.seconds < 2) return { recorded: false as const, reason: "too-fast" };

    const authUserId = await requireAuthId(ctx);
    const user = await ensureAppUser(ctx, authUserId);

    let verified = true;
    if (args.mode === "daily") {
      if (!args.dateKey) return { recorded: false as const, reason: "unverified" };
      const puzzle = await ctx.db
        .query("dailyPuzzles")
        .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey!))
        .unique();
      if (!puzzle) return { recorded: false as const, reason: "unverified" };
      verified = matchesSolution(puzzle.solution, args.values ?? []);
      if (!verified) return { recorded: false as const, reason: "mismatch" };
    }

    const now = Date.now();
    const today = dayKey();

    await ctx.db.insert("solves", {
      ownerKey: authUserId,
      mode: args.mode,
      dateKey: args.dateKey,
      difficulty: args.difficulty,
      width: args.width,
      height: args.height,
      seconds: args.seconds,
      steps: args.steps,
      hintsUsed: args.hintsUsed,
      aiUsed: args.aiUsed,
      verified,
      solvedAt: now,
    });

    let stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .unique();

    if (!stats) {
      const id = await ctx.db.insert("userStats", {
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
      stats = await ctx.db.get("userStats", id);
    }
    if (!stats) return { recorded: false as const, reason: "stats-missing" };

    const streakContinues = stats.lastSolvedDate === today;
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const isConsecutive = stats.lastSolvedDate === dayKey(yesterday);

    const nextCurrent = streakContinues
      ? stats.streakCurrent
      : isConsecutive
        ? stats.streakCurrent + 1
        : 1;

    await ctx.db.patch("userStats", stats._id, {
      solved: stats.solved + 1,
      totalSeconds: stats.totalSeconds + args.seconds,
      bestSeconds:
        stats.bestSeconds === 0 ? args.seconds : Math.min(stats.bestSeconds, args.seconds),
      streakCurrent: nextCurrent,
      streakBest: Math.max(stats.streakBest, nextCurrent),
      lastSolvedDate: today,
      hints: stats.hints + args.hintsUsed,
      aiCalls: stats.aiCalls + args.aiUsed,
      [args.difficulty]: stats[args.difficulty] + 1,
    });

    const periods = periodKeys();
    const keys = [periods.day, periods.week, periods.month, periods.allTime];
    for (const key of keys) {
      const existing = await ctx.db
        .query("periodScores")
        .withIndex("by_owner_period", (q) =>
          q.eq("ownerKey", authUserId).eq("periodKey", key),
        )
        .unique();

      if (existing) {
        await ctx.db.patch("periodScores", existing._id, {
          solved: existing.solved + 1,
          bestSeconds:
            existing.bestSeconds === 0
              ? args.seconds
              : Math.min(existing.bestSeconds, args.seconds),
          displayName: user.displayName ?? user.handle,
        });
      } else {
        await ctx.db.insert("periodScores", {
          periodKey: key,
          ownerKey: authUserId,
          displayName: user.displayName ?? user.handle,
          solved: 1,
          bestSeconds: args.seconds,
        });
      }
    }

    if (args.mode === "daily" && args.dateKey) {
      const existing = await ctx.db
        .query("dailyResults")
        .withIndex("by_owner_date", (q) =>
          q.eq("ownerKey", authUserId).eq("dateKey", args.dateKey!),
        )
        .unique();
      if (!existing) {
        await ctx.db.insert("dailyResults", {
          dateKey: args.dateKey,
          ownerKey: authUserId,
          displayName: user.displayName ?? user.handle,
          seconds: args.seconds,
          steps: args.steps,
          createdAt: now,
        });
      }
    }

    const unlocked: string[] = [];
    const candidates: [string, boolean][] = [
      ["first-solve", true],
      ["fast-5x5", args.width <= 5 && args.seconds <= 60],
      ["streak-7", nextCurrent >= 7],
      ["streak-30", nextCurrent >= 30],
      ["expert-clear", args.difficulty === "expert"],
      ["no-hint", args.hintsUsed === 0 && args.aiUsed === 0],
      ["hundred-solves", stats.solved + 1 >= 100],
    ];

    for (const [code, condition] of candidates) {
      if (!condition) continue;
      const already = await ctx.db
        .query("achievements")
        .withIndex("by_owner_code", (q) =>
          q.eq("ownerKey", authUserId).eq("code", code),
        )
        .unique();
      if (!already) {
        await ctx.db.insert("achievements", {
          ownerKey: authUserId,
          code,
          unlockedAt: now,
        });
        unlocked.push(code);
      }
    }

    let world: WorldAwardReceipt | undefined;
    if (args.mode !== "practice") {
      const insight = inspectEncodedGrid(args.grid);
      if (!insight) {
        world = {
          awarded: false,
          reason: "unreadable-grid",
          newBuildingIds: [],
          newAchievementCodes: [],
        };
      } else if (args.mode === "daily" && args.dateKey) {
        world = await applyWorldAward(ctx, {
          ownerKey: authUserId,
          source: "daily",
          sourceKey: args.dateKey,
          mode: "daily",
          difficulty: args.difficulty,
          playableCells: insight.playableCells,
          seconds: args.seconds,
          hintsUsed: args.hintsUsed,
          aiUsed: args.aiUsed,
          dateKey: args.dateKey,
          now,
          todayKey: today,
        });
      } else if (args.mode === "custom") {
        world = await applyWorldAward(ctx, {
          ownerKey: authUserId,
          source: "custom",
          sourceKey: insight.signature,
          mode: "custom",
          difficulty: args.difficulty,
          playableCells: insight.playableCells,
          seconds: args.seconds,
          hintsUsed: args.hintsUsed,
          aiUsed: args.aiUsed,
          now,
          todayKey: today,
        });
      }
    }

    return { recorded: true as const, unlocked, ...(world ? { world } : {}) };
  },
});

export const myStats = query({
  args: {},
  handler: async (ctx) => {
    const authUserId = await getAuthUserIdSafe(ctx);
    if (!authUserId) return null;

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .unique();

    const recent = await ctx.db
      .query("solves")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .order("desc")
      .take(10);

    const achievements = await ctx.db
      .query("achievements")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .collect();

    const saves = await ctx.db
      .query("saves")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .order("desc")
      .take(12);

    const today = new Date();
    const streakAlive =
      stats?.lastSolvedDate === dayKey(today) ||
      stats?.lastSolvedDate ===
        dayKey(new Date(today.getTime() - 86400000));

    return {
      solved: stats?.solved ?? 0,
      avgSeconds:
        stats && stats.solved > 0 ? Math.round(stats.totalSeconds / stats.solved) : 0,
      bestSeconds: stats?.bestSeconds ?? 0,
      streakCurrent: streakAlive ? (stats?.streakCurrent ?? 0) : 0,
      streakBest: stats?.streakBest ?? 0,
      byDifficulty: {
        easy: stats?.easy ?? 0,
        medium: stats?.medium ?? 0,
        hard: stats?.hard ?? 0,
        expert: stats?.expert ?? 0,
      },
      hints: stats?.hints ?? 0,
      aiCalls: stats?.aiCalls ?? 0,
      recent: recent.map((s) => ({
        id: s._id,
        difficulty: s.difficulty,
        width: s.width,
        height: s.height,
        seconds: s.seconds,
        steps: s.steps,
        solvedAt: s.solvedAt,
        mode: s.mode,
      })),
      achievements: achievements.map((a) => ({ code: a.code, unlockedAt: a.unlockedAt })),
      saves: saves.map((s) => ({
        id: s._id,
        title: s.title ?? null,
        width: s.grid.width,
        height: s.grid.height,
        updatedAt: s.updatedAt,
      })),
    };
  },
});

async function getAuthUserIdSafe(ctx: Parameters<typeof requireAuthId>[0]) {
  return await getAuthUserId(ctx);
}

export const savePuzzle = mutation({
  args: {
    grid: v.object({
      width: v.number(),
      height: v.number(),
      cells: v.array(
        v.object({
          kind: v.union(v.literal("white"), v.literal("black")),
          across: v.optional(v.union(v.number(), v.null())),
          down: v.optional(v.union(v.number(), v.null())),
          value: v.optional(v.union(v.number(), v.null())),
        }),
      ),
    }),
    title: v.optional(v.string()),
    stepIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const authUserId = await requireAuthId(ctx);

    const existing = await ctx.db
      .query("saves")
      .withIndex("by_owner", (q) => q.eq("ownerKey", authUserId))
      .collect();

    if (existing.length >= MAX_SAVES) {
      return { saved: false, reason: "limit" as const, limit: MAX_SAVES };
    }

    const now = Date.now();
    const signature = JSON.stringify(args.grid.cells.filter((c) => c.kind === "black"));
    const duplicate = existing.find(
      (s) =>
        JSON.stringify(s.grid.cells.filter((c) => c.kind === "black")) === signature,
    );

    if (duplicate) {
      await ctx.db.patch("saves", duplicate._id, {
        grid: args.grid,
        stepIndex: args.stepIndex,
        title: args.title ?? duplicate.title,
        updatedAt: now,
      });
      return { saved: true as const, updated: true as const };
    }

    await ctx.db.insert("saves", {
      ownerKey: authUserId,
      grid: args.grid,
      stepIndex: args.stepIndex,
      title: args.title,
      updatedAt: now,
    });

    return { saved: true as const, updated: false as const };
  },
});

export const deleteSave = mutation({
  args: { id: v.id("saves") },
  handler: async (ctx, args) => {
    const authUserId = await requireAuthId(ctx);
    const save = await ctx.db.get("saves", args.id);
    if (!save || save.ownerKey !== authUserId) throw new Error("Not found");
    await ctx.db.delete("saves", args.id);
  },
});

export const loadSave = query({
  args: { id: v.id("saves") },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserIdSafe(ctx);
    if (!authUserId) return null;
    const save = await ctx.db.get("saves", args.id);
    if (!save || save.ownerKey !== authUserId) return null;
    return { grid: save.grid, stepIndex: save.stepIndex, title: save.title };
  },
});

export const leaderboard = query({
  args: {
    period: v.union(
      v.literal("day"),
      v.literal("week"),
      v.literal("month"),
      v.literal("all"),
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserIdSafe(ctx);
    const periods = periodKeys();
    const key = args.period === "all" ? periods.allTime : periods[args.period];
    const limit = Math.min(args.limit ?? 25, 50);

    const rows = await ctx.db
      .query("periodScores")
      .withIndex("by_period_solved", (q) => q.eq("periodKey", key))
      .collect();

    const sorted = rows
      .map((row) => ({
        ownerKey: row.ownerKey,
        displayName: row.displayName,
        solved: row.solved,
        bestSeconds: row.bestSeconds,
      }))
      .sort((a, b) => b.solved - a.solved || a.bestSeconds - b.bestSeconds)
      .slice(0, limit)
      .map((row, index) => ({ ...row, rank: index + 1 }));

    const mine = authUserId
      ? sorted.find((row) => row.ownerKey === authUserId) ?? null
      : null;

    return { rows: sorted, mine };
  },
});

export const dailyLeaderboard = query({
  args: { dateKey: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("dailyResults")
      .withIndex("by_date_time", (q) => q.eq("dateKey", args.dateKey))
      .order("asc")
      .take(Math.min(args.limit ?? 20, 50));

    return rows.map((row, index) => ({
      rank: index + 1,
      displayName: row.displayName,
      seconds: row.seconds,
      steps: row.steps,
    }));
  },
});

export { dayKey, periodKeys, MAX_SAVES };
