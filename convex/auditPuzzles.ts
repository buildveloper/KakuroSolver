import { v } from "convex/values";
import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { checkPuzzle } from "../src/lib/kakuro/solver";
import { minWhiteCells } from "../src/lib/kakuro/generate";
import type { Grid } from "../src/lib/kakuro/types";

/**
 * Read-only audit of the puzzles already in the database.
 *
 * It never deletes, regenerates or rewrites anything. Counts and failing ids
 * are reported so a human can decide what to do — removing a daily puzzle a
 * solver has already attempted is not a decision a script should make.
 *
 *   npx convex run auditPuzzles:run
 *   npx convex run --prod auditPuzzles:run
 */
export const readRows = internalQuery({
  args: { take: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const take = Math.min(args.take ?? 2000, 5000);
    const daily = await ctx.db.query("dailyPuzzles").take(take);
    const practice = await ctx.db.query("practicePuzzles").take(take);

    return {
      daily: daily.map((puzzle) => ({
        id: puzzle._id as string,
        label: puzzle.dateKey,
        difficulty: puzzle.difficulty as string,
        grid: puzzle.grid,
      })),
      practice: practice.map((puzzle) => ({
        id: puzzle._id as string,
        label: puzzle.seed,
        difficulty: puzzle.difficulty as string,
        grid: puzzle.grid,
      })),
    };
  },
});

type Table = "dailyPuzzles" | "practicePuzzles";

export const run = internalAction({
  args: {
    take: v.optional(v.number()),
    budgetMs: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const budgetMs = args.budgetMs ?? 3000;
    const rows = await ctx.runQuery(internal.auditPuzzles.readRows, { take: args.take });

    type Failure = {
      table: Table;
      id: string;
      label: string;
      difficulty: string;
      solutions: number;
      logicOnly: boolean;
      complete: boolean;
    };

    const failures: Failure[] = [];
    const summary: Record<Table, { checked: number; passing: number; nonUnique: number; needsGuess: number; unverified: number; thin: number }> = {
      dailyPuzzles: { checked: 0, passing: 0, nonUnique: 0, needsGuess: 0, unverified: 0, thin: 0 },
      practicePuzzles: { checked: 0, passing: 0, nonUnique: 0, needsGuess: 0, unverified: 0, thin: 0 },
    };

    const inspect = (
      table: Table,
      row: { id: string; label: string; difficulty: string; grid: Grid },
    ) => {
      const check = checkPuzzle(row.grid, { budgetMs });
      const bucket = summary[table];
      bucket.checked++;

      const failure = (): Failure => ({
        table,
        id: row.id,
        label: row.label,
        difficulty: row.difficulty,
        solutions: check.solutions,
        logicOnly: check.logicOnly,
        complete: check.complete,
      });

      const whites = row.grid.cells.filter((cell) => cell.kind === "white").length;
      if (whites < minWhiteCells(row.grid.width, row.grid.height)) {
        bucket.thin++;
        failures.push(failure());
        return;
      }
      if (!check.complete) {
        bucket.unverified++;
        failures.push(failure());
        return;
      }
      if (!check.unique) {
        bucket.nonUnique++;
        failures.push(failure());
        return;
      }
      if (!check.logicOnly) {
        bucket.needsGuess++;
        failures.push(failure());
        return;
      }
      bucket.passing++;
    };

    for (const row of rows.daily) inspect("dailyPuzzles", row as never);
    for (const row of rows.practice) inspect("practicePuzzles", row as never);

    return {
      summary,
      failureCount: failures.length,
      failures,
      note: "Read-only. Nothing was deleted or regenerated.",
    };
  },
});
