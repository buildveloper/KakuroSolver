import { v } from "convex/values";
import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { generatePuzzleDetailed, minWhiteCells, MIN_RUNS } from "../src/lib/kakuro/generate";
import { runsOf } from "../src/lib/kakuro/grid";
import type { Grid } from "../src/lib/kakuro/types";

const DIFFICULTY_CYCLE = [
  "easy",
  "easy",
  "medium",
  "medium",
  "hard",
  "easy",
  "expert",
] as const;

function dateKeyFor(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dimensionsFor(dateKey: string): number {
  const day = Number(dateKey.slice(-2));
  if (day % 7 === 0) return 11;
  if (day % 3 === 0) return 9;
  return 7;
}

function difficultyFor(dateKey: string) {
  const dayIndex =
    Math.floor(new Date(`${dateKey}T00:00:00Z`).getTime() / 86400000) %
    DIFFICULTY_CYCLE.length;
  return DIFFICULTY_CYCLE[dayIndex];
}

/**
 * Fills the daily-puzzle buffer.
 *
 * Generation is CPU-bound, so it runs here in an action rather than in a
 * mutation: Convex caps mutation execution at one second, and generating a
 * single grid can take most of that. The action does the work, then writes
 * each finished grid through a fast mutation.
 */
export const generateUpcoming = internalAction({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const days = Math.min(args.days ?? 30, 60);
    const created: string[] = [];
    const skipped: string[] = [];
    const failed: string[] = [];

    for (let offset = 0; offset < days; offset++) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() + offset);
      const key = dateKeyFor(date);

      const exists = await ctx.runQuery(internal.daily.hasPuzzle, { dateKey: key });
      if (exists) {
        skipped.push(key);
        continue;
      }

      const size = dimensionsFor(key);
      const difficulty = difficultyFor(key);

      // The scheduled size first, then 7×7. The random-layout generator meets
      // the white-cell floor at 7×7 and 9×9 but not reliably at 11×11, so the
      // fallback keeps the daily fresh and playable instead of repeating
      // yesterday's puzzle. See docs/puzzle-uniqueness-audit.md.
      const generated =
        generateDaily(size, key, difficulty, "") ??
        (size <= 9 ? null : generateDaily(7, key, difficulty, "-7"));

      if (!generated) {
        failed.push(key);
        continue;
      }

      await ctx.runMutation(internal.daily.insertPuzzle, {
        dateKey: key,
        grid: generated.puzzle,
        solution: generated.solution,
        difficulty: generated.difficulty,
      });

      created.push(key);
    }

    return {
      created: created.length,
      skipped: skipped.length,
      failed: failed.length,
      dates: created,
      failedDates: failed,
    };
  },
});

/**
 * One generation attempt at a given size.
 *
 * The attempt count is only a ceiling; the wall-clock budget is the real limit,
 * because most random layouts are rejected. Smallest-digit-first filling pushes
 * clue sums toward their minimum, which is what lets a grid pass the uniqueness
 * gate with enough white cells to be worth solving.
 */
function generateDaily(size: number, key: string, difficulty: ReturnType<typeof difficultyFor>, suffix: string) {
  return generatePuzzleDetailed({
    width: size,
    height: size,
    difficulty,
    seed: `daily-${key}${suffix}`,
    attempts: 20000,
    fillBias: "extreme",
    // Every published grid must be unique and solvable by deduction alone;
    // generatePuzzleDetailed enforces that via checkPuzzle. Uniqueness is rare
    // in a random layout, so the search is wall-clock bounded and a null result
    // is retried on the next run rather than served.
    budgetMs: 20000,
  });
}

/**
 * Replaces published days that a player would call broken.
 *
 * A grid is thin when it has fewer white cells or runs than the generator's own
 * quality floor — today's 7×7 with four playable cells is the case this exists
 * for. Any day not listed is left untouched.
 */
export const findThin = internalQuery({
  args: { dateKeys: v.array(v.string()) },
  handler: async (ctx, args): Promise<string[]> => {
    const thin: string[] = [];
    for (const dateKey of args.dateKeys) {
      const puzzle = await ctx.db
        .query("dailyPuzzles")
        .withIndex("by_date", (q) => q.eq("dateKey", dateKey))
        .unique();
      if (!puzzle) continue;

      const grid = puzzle.grid as Grid;
      const whites = grid.cells.filter((cell) => cell.kind === "white").length;
      const floor = minWhiteCells(grid.width, grid.height);
      if (whites < floor || runsOf(grid).length < MIN_RUNS) thin.push(dateKey);
    }
    return thin;
  },
});

export const repairThin = internalAction({
  args: {
    dateKeys: v.optional(v.array(v.string())),
    maxRetries: v.optional(v.number()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{
    checked: number;
    thin: string[];
    repaired: string[];
    failed: string[];
  }> => {
    const today = dateKeyFor(new Date());
    const candidates = args.dateKeys ?? [today];
    const retries = Math.min(Math.max(args.maxRetries ?? 3, 1), 6);

    const thin = (await ctx.runQuery(internal.pregenerate.findThin, {
      dateKeys: candidates,
    })) as string[];

    const repaired: string[] = [];
    const failed: string[] = [];

    for (const key of thin) {
      const size = dimensionsFor(key);
      const difficulty = difficultyFor(key);
      let replaced = false;

      for (let attempt = 0; attempt < retries && !replaced; attempt++) {
        const generated =
          generateDaily(size, key, difficulty, `-repair-${attempt}`) ??
          (size <= 9
            ? null
            : generateDaily(7, key, difficulty, `-repair-7-${attempt}`));
        if (!generated) continue;

        // Generate before deleting: a failed repair must leave the old row in
        // place rather than emptying the day.
        const removed = await ctx.runMutation(internal.daily.deleteByDate, { dateKey: key });
        if (!removed.deleted) break;

        const inserted = await ctx.runMutation(internal.daily.insertPuzzle, {
          dateKey: key,
          grid: generated.puzzle,
          solution: generated.solution,
          difficulty: generated.difficulty,
        });
        replaced = inserted.inserted;
      }

      if (replaced) repaired.push(key);
      else failed.push(key);
    }

    return { checked: candidates.length, thin, repaired, failed };
  },
});
