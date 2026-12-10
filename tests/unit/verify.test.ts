import { describe, expect, it } from "vitest";
import { matchesSolution, whiteValues } from "../../src/lib/kakuro/verify";
import { isSolvedCorrectly, solveGrid } from "../../src/lib/kakuro/solver";
import { defaultGrid } from "../../src/lib/kakuro/defaultGrid";

describe("solution matching", () => {
  it("extracts played digits in row-major order", () => {
    const grid = {
      width: 2,
      height: 1,
      cells: [
        { kind: "black" as const, across: 3, down: null, value: null },
        { kind: "white" as const, across: null, down: null, value: 3 },
      ],
    };
    expect(whiteValues(grid)).toEqual([3]);
  });

  it("accepts the stored solution", () => {
    const solved = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    expect(solved.solution).toBeDefined();
    if (!solved.solution) return;
    expect(matchesSolution(solved.solution, whiteValues(solved.solution))).toBe(true);
  });

  it("rejects a partial submission", () => {
    const solved = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    if (!solved.solution) throw new Error("no solution");
    const values = whiteValues(solved.solution);
    // Solve on an empty grid is exactly the case Adam reported: no digits at all.
    expect(matchesSolution(solved.solution, [])).toBe(false);
    expect(matchesSolution(solved.solution, values.slice(0, -1))).toBe(false);
  });

  it("rejects a changed digit", () => {
    const solved = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    if (!solved.solution) throw new Error("no solution");
    const values = whiteValues(solved.solution);
    const tampered = [...values];
    tampered[0] = tampered[0] === 1 ? 2 : 1;
    expect(matchesSolution(solved.solution, tampered)).toBe(false);
  });

  it("rejects duplicates and extra values", () => {
    const solved = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    if (!solved.solution) throw new Error("no solution");
    const values = whiteValues(solved.solution);
    expect(matchesSolution(solved.solution, [...values, values[0]])).toBe(false);
    expect(matchesSolution(solved.solution, values.map(() => 1))).toBe(false);
  });

  it("only counts a complete and consistent filling as solved", () => {
    const solved = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    if (!solved.solution) throw new Error("no solution");
    expect(isSolvedCorrectly(solved.solution)).toBe(true);
    // The homepage empty grid is not a solve, however the page labels it.
    expect(isSolvedCorrectly(defaultGrid)).toBe(false);
  });
});
