import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";
import { requireAuthId } from "./users";
import { generatePuzzleDetailed } from "../src/lib/kakuro/generate";
import { matchesSolution } from "../src/lib/kakuro/verify";
import { inspectGrid } from "../src/lib/gamification/grid-insight";
import { utcDayKeyFromMs } from "../src/lib/gamification/dates";
import { applyWorldAward } from "./gamificationCore";
import type { WorldAwardReceipt } from "../src/lib/gamification/types";

/**
 * Unlimited free practice, in the spirit of the site: no daily cap, no plan.
 * A puzzle is served at the solver's rating and the rating moves by Elo, which
 * is what makes "next puzzle" meaningful without a paywall.
 */

const difficulty = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard"),
  v.literal("expert"),
);

const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;

const BANK_SIZE = 12;
const BANK_LOW_WATER = 4;
const START_RATING = 1200;
const K_FACTOR = 24;

/** Grid size and rating band per difficulty. */
const BANDS = {
  easy: { size: 7, rating: 900 },
  medium: { size: 9, rating: 1200 },
  hard: { size: 11, rating: 1500 },
  expert: { size: 13, rating: 1800 },
} as const;

const levelFor = (rating: number) =>
  rating < 1050 ? "easy" : rating < 1350 ? "medium" : rating < 1650 ? "hard" : "expert";

function generatePractice(
  size: number,
  level: (typeof DIFFICULTIES)[number],
  seed: string,
) {
  return generatePuzzleDetailed({
    width: size,
    height: size,
    difficulty: level,
    seed,
    attempts: 2000,
    fillBias: "extreme",
    budgetMs: 20000,
  });
}

const gridValidator = v.object({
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
});

function expectedScore(rating: number, puzzleRating: number): number {
  return 1 / (1 + 10 ** ((puzzleRating - rating) / 400));
}

/**
 * Next puzzle at the solver's level, excluding anything they have already
 * attempted so the same grid is never served twice.
 */
export const nextPuzzle = query({
  args: {},
  handler: async (ctx) => {
    const ownerKey = await getAuthUserId(ctx);
    if (!ownerKey) return { ok: false as const, reason: "signin" as const };

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .first();
    const rating = stats?.rating ?? START_RATING;
    const level = levelFor(rating);

    const attempted = new Set(
      (await ctx.db
        .query("practiceAttempts")
        .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
        .take(2000)).map((row) => row.puzzleId),
    );

    const pool = await ctx.db
      .query("practicePuzzles")
      .withIndex("by_difficulty", (q) => q.eq("difficulty", level))
      .take(120);

    const fresh = pool.filter((puzzle) => !attempted.has(puzzle._id));
    if (fresh.length === 0) return { ok: false as const, reason: "empty" as const, rating };

    fresh.sort(
      (a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating),
    );

    return {
      ok: true as const,
      puzzleId: fresh[0]._id,
      grid: fresh[0].grid,
      difficulty: fresh[0].difficulty,
      puzzleRating: fresh[0].rating,
      rating,
      level,
    };
  },
});

/**
 * Records an attempt and moves the rating.
 *
 * The only way to claim a win is to send the digits you filled. They are checked
 * against the stored solution, so pressing a button without solving cannot gain
 * rating — a `solved` claim that does not match is scored as a loss.
 */
export const submitPractice = mutation({
  args: {
    puzzleId: v.id("practicePuzzles"),
    seconds: v.number(),
    values: v.optional(v.array(v.number())),
    gaveUp: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const ownerKey = await requireAuthId(ctx);

    const puzzle = await ctx.db.get("practicePuzzles", args.puzzleId);
    if (!puzzle) return { ok: false as const, reason: "missing" as const };

    const previous = await ctx.db
      .query("practiceAttempts")
      .withIndex("by_owner_puzzle", (q) =>
        q.eq("ownerKey", ownerKey).eq("puzzleId", args.puzzleId),
      )
      .first();
    if (previous) return { ok: false as const, reason: "duplicate" as const };

    const solved = !args.gaveUp && matchesSolution(puzzle.solution, args.values ?? []);

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .first();

    const rating = stats?.rating ?? START_RATING;
    const expected = expectedScore(rating, puzzle.rating);
    const delta = Math.round(K_FACTOR * ((solved ? 1 : 0) - expected));
    const next = Math.max(100, rating + delta);

    const now = Date.now();
    await ctx.db.insert("practiceAttempts", {
      ownerKey,
      puzzleId: args.puzzleId,
      solved,
      seconds: Math.max(0, Math.round(args.seconds)),
      ratingDelta: delta,
      createdAt: now,
    });

    if (stats) {
      await ctx.db.patch("userStats", stats._id, {
        rating: next,
        ratingPeak: Math.max(stats.ratingPeak ?? START_RATING, next),
        ratedCount: (stats.ratedCount ?? 0) + 1,
      });
    } else {
      // First rated attempt for this account: without a row the rating would
      // silently reset to the starting value on the next load.
      await ctx.db.insert("userStats", {
        ownerKey,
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
        rating: next,
        ratingPeak: Math.max(START_RATING, next),
        ratedCount: 1,
      });
    }

    let world: WorldAwardReceipt | undefined;
    if (solved) {
      const insight = inspectGrid(puzzle.grid);
      world = await applyWorldAward(ctx, {
        ownerKey,
        source: "practice",
        sourceKey: String(args.puzzleId),
        mode: "practice",
        difficulty: puzzle.difficulty,
        playableCells: insight.playableCells,
        seconds: args.seconds,
        hintsUsed: 0,
        aiUsed: 0,
        now,
        todayKey: utcDayKeyFromMs(now),
      });
    }

    return {
      ok: true as const,
      rating: next,
      previous: rating,
      delta,
      level: levelFor(next),
      ...(world ? { world } : {}),
    };
  },
});

/** Rating for the current user, used by /stats and the practice board. */
export const myRating = query({
  args: {},
  handler: async (ctx) => {
    const ownerKey = await getAuthUserId(ctx);
    if (!ownerKey) return null;

    const stats = await ctx.db
      .query("userStats")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .first();

    const attempts = await ctx.db
      .query("practiceAttempts")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .take(500);

    return {
      rating: stats?.rating ?? START_RATING,
      peak: stats?.ratingPeak ?? START_RATING,
      solved: attempts.filter((row) => row.solved).length,
      attempted: attempts.length,
      level: levelFor(stats?.rating ?? START_RATING),
      recent: attempts
        .slice(-10)
        .reverse()
        .map((row) => ({
          solved: row.solved,
          delta: row.ratingDelta,
          seconds: row.seconds,
        })),
    };
  },
});

/** Rating board, same shape as the solve leaderboards. */
export const ratingBoard = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 25, 50);
    const rows = await ctx.db.query("userStats").collect();

    const appUsers = await ctx.db.query("appUsers").collect();
    const names = new Map(appUsers.map((user) => [user.authUserId, user.displayName ?? user.handle]));

    return rows
      .filter((row) => (row.ratedCount ?? 0) > 0)
      .sort((a, b) => (b.rating ?? START_RATING) - (a.rating ?? START_RATING))
      .slice(0, limit)
      .map((row, index) => ({
        rank: index + 1,
        displayName: names.get(row.ownerKey) ?? "Solver",
        rating: row.rating ?? START_RATING,
        peak: row.ratingPeak ?? START_RATING,
        solved: row.ratedCount ?? 0,
      }));
  },
});

export const insertBankPuzzle = internalMutation({
  args: {
    difficulty,
    grid: gridValidator,
    solution: gridValidator,
    rating: v.number(),
    seed: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("practicePuzzles", {
      difficulty: args.difficulty,
      grid: args.grid,
      solution: args.solution,
      rating: args.rating,
      seed: args.seed,
      createdAt: Date.now(),
    });
    return null;
  },
});

export const bankDepthFor = internalQuery({
  args: { difficulty },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("practicePuzzles")
      .withIndex("by_difficulty", (q) => q.eq("difficulty", args.difficulty))
      .take(BANK_SIZE);
    return rows.length;
  },
});

/**
 * Tops up the bank. Generation is CPU-bound and can take most of a second, so
 * it runs in an action and writes finished grids through a fast mutation —
 * the same split the daily-puzzle generator uses.
 */
export const generateBank = internalAction({
  args: { perDifficulty: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const wanted = Math.min(args.perDifficulty ?? 3, 8);
    const created: string[] = [];

    for (const level of DIFFICULTIES) {
      const existing = await ctx.runQuery(internal.practice.bankDepthFor, { difficulty: level });
      if (existing >= BANK_LOW_WATER) continue;

      const band = BANDS[level];

      for (let index = 0; index < wanted; index++) {
        const seed = `practice-${level}-${Date.now()}-${index}`;
        // Same publish gate as the daily puzzle: unique and deduction-only,
        // with the white-cell floor. Larger band sizes often cannot meet the
        // floor with this generator, so fall back to 7×7 rather than leave the
        // bank empty.
        const generated =
          generatePractice(band.size, level, seed) ??
          (band.size === 7 ? null : generatePractice(7, level, `${seed}-7`));
        if (!generated) continue;

        await ctx.runMutation(internal.practice.insertBankPuzzle, {
          difficulty: level,
          grid: generated.puzzle,
          solution: generated.solution,
          rating: band.rating + Math.round(generated.score * 100),
          seed,
        });
        created.push(seed);
      }
    }

    return { created: created.length };
  },
});

export { START_RATING, BANK_SIZE, levelFor };
