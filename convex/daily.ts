import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { generatePuzzleDetailed } from "../src/lib/kakuro/generate";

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

export const ensureDailyPuzzle = internalMutation({
  args: { dateKey: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const key = args.dateKey ?? dateKeyFor();

    const existing = await ctx.db
      .query("dailyPuzzles")
      .withIndex("by_date", (q) => q.eq("dateKey", key))
      .unique();
    if (existing) return { created: false, dateKey: key };

    const dayIndex =
      Math.floor(new Date(`${key}T00:00:00Z`).getTime() / 86400000) %
      DIFFICULTY_CYCLE.length;
    const target = DIFFICULTY_CYCLE[dayIndex];
    const size = dimensionsFor(key);

    const generated = generatePuzzleDetailed({
      width: size,
      height: size,
      difficulty: target,
      seed: `daily-${key}`,
      attempts: 18,
    });

    if (!generated) return { created: false, dateKey: key, reason: "generation-failed" };

    await ctx.db.insert("dailyPuzzles", {
      dateKey: key,
      grid: generated.puzzle,
      solution: generated.solution,
      difficulty: generated.difficulty,
      createdAt: Date.now(),
    });

    return { created: true, dateKey: key, difficulty: generated.difficulty };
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

    const expected = puzzle.solution.cells
      .map((cell) => (cell.kind === "white" ? cell.value ?? 0 : 0))
      .filter((value, index) => puzzle.grid.cells[index].kind === "white");

    if (expected.length !== args.values.length) return { valid: false };
    return { valid: expected.every((value, index) => value === args.values[index]) };
  },
});

export { dateKeyFor, dimensionsFor, difficulty };
