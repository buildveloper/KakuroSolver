import { v } from "convex/values";
import { internalMutation, internalQuery, query } from "./_generated/server";
import { generatePuzzleDetailed } from "../src/lib/kakuro/generate";
import { matchesSolution } from "../src/lib/kakuro/verify";

const difficulty = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard"),
  v.literal("expert"),
);

const DIFFICULTY_CYCLE = [
  "easy",
  "easy",
  "medium",
  "medium",
  "hard",
  "easy",
  "expert",
] as const;

function dateKeyFor(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function dimensionsFor(dateKey: string): number {
  const day = Number(dateKey.slice(-2));
  if (day % 7 === 0) return 11;
  if (day % 3 === 0) return 9;
  return 7;
}

export const getByDate = query({
  args: { dateKey: v.string() },
  handler: async (ctx, args) => {
    const puzzle = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey))
      .unique();
    if (!puzzle) return null;
    return {
      dateKey: puzzle.dateKey,
      grid: puzzle.grid,
      difficulty: puzzle.difficulty,
    };
  },
});

export const today = query({
  args: {},
  handler: async (ctx) => {
    const key = dateKeyFor();
    const puzzle = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", key))
      .unique();
    if (!puzzle) {
      const previous = await ctx.db.query("dailyPuzzles").withIndex("by_date").order("desc").first();
      if (!previous) return null;
      return {
        dateKey: previous.dateKey,
        grid: previous.grid,
        difficulty: previous.difficulty,
        stale: true,
      };
    }
    return {
      dateKey: puzzle.dateKey,
      grid: puzzle.grid,
      difficulty: puzzle.difficulty,
      stale: false,
    };
  },
});

/** Cheap existence check used by the generator action. */
export const hasPuzzle = internalQuery({
  args: { dateKey: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey))
      .unique();
    return existing !== null;
  },
});

/** Insert a grid that was generated in an action. Mutations stay fast. */
export const insertPuzzle = internalMutation({
  args: {
    dateKey: v.string(),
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
    solution: v.object({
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
    difficulty,
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey))
      .unique();
    if (existing) return { inserted: false };

    await ctx.db.insert("dailyPuzzles", {
      dateKey: args.dateKey,
      grid: args.grid,
      solution: args.solution,
      difficulty: args.difficulty,
      createdAt: Date.now(),
    });
    return { inserted: true };
  },
});

export const verifyDailySolution = query({
  args: { dateKey: v.string(), values: v.array(v.number()) },
  handler: async (ctx, args) => {
    const puzzle = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey))
      .unique();
    if (!puzzle) return { valid: false };

    return { valid: matchesSolution(puzzle.solution, args.values) };
  },
});

/**
 * Removes one published day so the generator can replace it.
 *
 * Used by `pregenerate:repairThin`, and only for a grid that fails the quality
 * floor — a normal daily is never deleted. Recorded results for that day are
 * removed too: they were times on a different puzzle, so keeping them would put
 * incomparable entries on the leaderboard.
 */
export const deleteByDate = internalMutation({
  args: { dateKey: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", args.dateKey))
      .unique();
    if (!existing) return { deleted: false };

    const results = await ctx.db
      .query("dailyResults")
      .withIndex("by_date_time", (q) => q.eq("dateKey", args.dateKey))
      .collect();
    for (const result of results) await ctx.db.delete("dailyResults", result._id);

    await ctx.db.delete("dailyPuzzles", existing._id);
    return { deleted: true, clearedResults: results.length };
  },
});

export { dateKeyFor, dimensionsFor, difficulty };
