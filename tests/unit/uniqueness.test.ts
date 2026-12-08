import { describe, expect, it } from "vitest";
import type { Grid } from "../../src/lib/kakuro/types";
import { checkPuzzle, countSolutions, solveLogicOnly } from "../../src/lib/kakuro/solver";
import { defaultGrid } from "../../src/lib/kakuro/defaultGrid";
import { generatePuzzleDetailed } from "../../src/lib/kakuro/generate";

/**
 * A 2x2 block of playable cells. Every across run totals 5 and every down run
 * totals 5, so 1-4 / 4-1 and 2-3 / 3-2 both satisfy every clue — four valid
 * fillings in total. Verified independently with a brute-force counter.
 */
const NON_UNIQUE: Grid = {
  width: 4,
  height: 4,
  cells: [
    { kind: "black", across: null, down: null },
    { kind: "black", across: null, down: 5 },
    { kind: "black", across: null, down: 5 },
    { kind: "black", across: null, down: null },
    { kind: "black", across: 5, down: null },
    { kind: "white" },
    { kind: "white" },
    { kind: "black" },
    { kind: "black", across: 5, down: null },
    { kind: "white" },
    { kind: "white" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
  ],
};

/** The 4x4 from solver.test.ts, forced end to end by unique combinations. */
const UNIQUE: Grid = {
  width: 4,
  height: 4,
  cells: [
    { kind: "black", across: null, down: null },
    { kind: "black", across: null, down: 4 },
    { kind: "black", across: null, down: 6 },
    { kind: "black", across: null, down: null },
    { kind: "black", across: 3, down: null },
    { kind: "white" },
    { kind: "white" },
    { kind: "black" },
    { kind: "black", across: 7, down: null },
    { kind: "white" },
    { kind: "white" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
    { kind: "black" },
  ],
};

/** Two across runs share a cell with totals that cannot agree. */
const CONTRADICTORY: Grid = {
  width: 3,
  height: 3,
  cells: [
    { kind: "black", across: 3, down: 3 },
    { kind: "black", across: 3, down: null },
    { kind: "white" },
    { kind: "black", across: null, down: 3 },
    { kind: "white" },
    { kind: "white" },
    { kind: "white" },
    { kind: "white" },
    { kind: "white" },
  ],
};

describe("solution counting", () => {
  it("finds exactly one solution for a forced grid", () => {
    const result = countSolutions(UNIQUE);
    expect(result.count).toBe(1);
    expect(result.complete).toBe(true);
  });

  it("stops at two for an ambiguous grid", () => {
    const result = countSolutions(NON_UNIQUE);
    expect(result.count).toBe(2);
    expect(result.complete).toBe(true);
  });

  it("reports zero for contradictory clues", () => {
    const result = countSolutions(CONTRADICTORY);
    expect(result.count).toBe(0);
    expect(result.complete).toBe(true);
  });

  it("never reports a truncated search as complete", () => {
    const result = countSolutions(defaultGrid, { budgetMs: 0 });
    expect(result.complete).toBe(false);
    expect(result.count).toBeLessThan(2);
  });
});

describe("logic-only solving", () => {
  it("solves a forced grid without guessing", () => {
    const result = solveLogicOnly(UNIQUE);
    expect(result.ok).toBe(true);
    expect(result.techniqueCounts.guess).toBeUndefined();
  });

  it("stalls on a grid that needs a branch", () => {
    const result = solveLogicOnly(NON_UNIQUE);
    expect(result.ok).toBe(false);
  });

  it("does not claim success when the budget expires", () => {
    const result = solveLogicOnly(defaultGrid, { budgetMs: 0 });
    expect(result.complete).toBe(false);
    expect(result.ok).toBe(false);
  });
});

describe("publish gate", () => {
  it("passes a unique, deduction-only puzzle", () => {
    const check = checkPuzzle(UNIQUE);
    expect(check.solutions).toBe(1);
    expect(check.unique).toBe(true);
    expect(check.logicOnly).toBe(true);
    expect(check.guesses).toBe(0);
    expect(check.difficulty).toBeDefined();
  });

  it("rejects a puzzle with more than one solution", () => {
    const check = checkPuzzle(NON_UNIQUE);
    expect(check.solutions).toBeGreaterThan(1);
    expect(check.unique).toBe(false);
  });

  it("rejects a puzzle with no solution", () => {
    const check = checkPuzzle(CONTRADICTORY);
    expect(check.solutions).toBe(0);
    expect(check.unique).toBe(false);
  });

  it("rejects a puzzle it could not verify in time", () => {
    const check = checkPuzzle(defaultGrid, { budgetMs: 0 });
    expect(check.complete).toBe(false);
    expect(check.unique).toBe(false);
    expect(check.logicOnly).toBe(false);
  });
});

/**
 * The shipped demo grid is currently NOT unique and NOT solvable by deduction
 * alone. An independent brute-force counter finds at least five distinct valid
 * fillings, and they check out against the clues by hand; the deduction-only
 * pass stalls after a handful of intersections.
 *
 * Replacing the homepage grid is a user-visible change, so it is listed for
 * approval in docs/puzzle-uniqueness-audit.md. This assertion records the real
 * state of the file; once the grid is replaced it must flip to expecting a
 * unique, deduction-only puzzle.
 */
describe("shipped default grid", () => {
  it("is flagged as non-unique by the gate", () => {
    const check = checkPuzzle(defaultGrid, { budgetMs: 5000 });
    expect(check.complete).toBe(true);
    expect(check.unique).toBe(false);
    expect(check.solutions).toBeGreaterThan(1);
    expect(check.logicOnly).toBe(false);
  });
});

describe("generator gate", () => {
  it("only returns puzzles that pass the gate", () => {
    for (const size of [7, 9]) {
      for (let index = 0; index < 2; index++) {
        const generated = generatePuzzleDetailed({
          width: size,
          height: size,
          difficulty: "medium",
          seed: `uniqueness-${size}-${index}`,
          attempts: 6,
        });
        if (!generated) continue;

        const check = checkPuzzle(generated.puzzle, { budgetMs: 5000 });
        expect(check.complete, `seed ${size}-${index}: check did not finish`).toBe(true);
        expect(check.unique, `seed ${size}-${index}: ${check.solutions} solutions`).toBe(true);
        expect(check.logicOnly, `seed ${size}-${index}: needs a guess`).toBe(true);
      }
    }
  }, 60000);
});
