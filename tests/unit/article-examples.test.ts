import { describe, expect, it } from "vitest";
import { checkPuzzle, solveGrid } from "@/lib/kakuro/solver";
import type { Grid } from "@/lib/kakuro/types";

/**
 * The how-to article publishes a 2×2 worked example and calls it unique.
 * Keep that claim tied to the solver so an edit cannot quietly publish a
 * grid with a different or non-unique answer.
 */
function verifiedExample(): Grid {
  const black = (across: number | null, down: number | null) => ({
    kind: "black" as const,
    across,
    down,
    value: null,
  });
  const white = { kind: "white" as const, across: null, down: null, value: null };

  return {
    width: 3,
    height: 3,
    cells: [
      black(null, null),
      black(null, 4),
      black(null, 6),
      black(3, null),
      white,
      white,
      black(7, null),
      white,
      white,
    ],
  };
}

describe("published worked example", () => {
  it("has exactly one solution and is solvable without guessing", () => {
    const check = checkPuzzle(verifiedExample(), { budgetMs: 2000, limit: 2 });
    expect(check.solutions).toBe(1);
    expect(check.unique).toBe(true);
    expect(check.logicOnly).toBe(true);
  });

  it("solves to the published 1 2 / 3 4 filling", () => {
    const solved = solveGrid(verifiedExample(), { budgetMs: 2000, nodeCap: 10000 });
    expect(solved.status).toBe("solved");
    expect(solved.solution).toBeDefined();
    const values = solved.solution!.cells
      .filter((cell) => cell.kind === "white")
      .map((cell) => cell.value);
    expect(values).toEqual([1, 2, 3, 4]);
  });
});
