import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { generatePuzzleDetailed } from "../src/lib/kakuro/generate";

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
      const generated = generatePuzzleDetailed({
        width: size,
        height: size,
        difficulty: difficultyFor(key),
        seed: `daily-${key}`,
        attempts: 14,
        // Every published grid must be unique and solvable by deduction alone;
        // generatePuzzleDetailed enforces that via checkPuzzle. Uniqueness is
        // rare in a random layout, so the search is wall-clock bounded and a
        // null result is simply retried on the next run rather than served.
        budgetMs: 20000,
      });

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
