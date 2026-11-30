import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { generatePuzzleDetailed } from "../../src/lib/kakuro/generate";
import { solveGrid } from "../../src/lib/kakuro/solver";
import { runsOf } from "../../src/lib/kakuro/grid";

/**
 * Regenerates the shipped default grid. Explicit opt-in so a normal test run
 * never rewrites source:
 *   REGENERATE_GRID=1 npx vitest run tests/unit/regenerate-default.test.ts
 */
describe("regenerate default grid", () => {
  it("writes the most approachable 9x9 it can find", () => {
    if (process.env.REGENERATE_GRID !== "1") {
      expect(true).toBe(true);
      return;
    }

    let best: {
      puzzle: NonNullable<ReturnType<typeof generatePuzzleDetailed>>["puzzle"];
      guesses: number;
      steps: number;
      whites: number;
      seed: string;
    } | null = null;

    for (let i = 0; i < 25; i++) {
      const seed = `home-v3-${i}`;
      const result = generatePuzzleDetailed({
        width: 9,
        height: 9,
        difficulty: "easy",
        seed,
        attempts: 20,
      });
      if (!result) continue;

      const runs = runsOf(result.puzzle).map((r) => r.cells.length);
      if (Math.min(...runs) < 2) continue;

      const solved = solveGrid(result.puzzle, { budgetMs: 3000, nodeCap: 40000 });
      if (solved.status !== "solved") continue;

      const guesses = solved.techniqueCounts?.guess ?? 0;
      const whites = result.puzzle.cells.filter((c) => c.kind === "white").length;

      // A homepage demo grid should look substantial: most of the 7x7 interior
      // playable, which on a 9x9 means at least 33 white cells.
      if (whites < 33) continue;

      if (
        !best ||
        guesses < best.guesses ||
        (guesses === best.guesses && solved.steps.length < best.steps)
      ) {
        best = { puzzle: result.puzzle, guesses, steps: solved.steps.length, whites, seed };
      }
    }

    if (!best) {
      throw new Error("No suitable grid found; widen the seed range.");
    }

    const cells = best.puzzle.cells.map((cell) => ({
      kind: cell.kind,
      across: cell.across ?? null,
      down: cell.down ?? null,
      value: null,
    }));

    const output = `import type { Grid } from "./types";

/**
 * The grid shown on the solver page at first load. Generated offline and
 * checked for a unique solution, with every run between 2 and 9 cells.
 *
 * Regenerate with:
 *   REGENERATE_GRID=1 npx vitest run tests/unit/regenerate-default.test.ts
 */
export const defaultGrid: Grid = ${JSON.stringify(
      { width: best.puzzle.width, height: best.puzzle.height, cells },
      null,
      2,
    )};
`;

    writeFileSync(
      resolve(__dirname, "../../src/lib/kakuro/defaultGrid.ts"),
      output,
      "utf8",
    );

    // eslint-disable-next-line no-console
    console.log(
      `chosen ${best.seed}: ${best.steps} steps, ${best.guesses} guesses, ${best.whites} white cells`,
    );
  });
});
