import { describe, expect, it } from "vitest";
import { defaultGrid } from "../../src/lib/kakuro/defaultGrid";
import { validateGrid, runsOf } from "../../src/lib/kakuro/grid";
import { isSolvedCorrectly, solveGrid } from "../../src/lib/kakuro/solver";
import { isValidSum } from "../../src/lib/kakuro/combinations";

describe("default solver-page grid", () => {
  it("is a well-formed grid", () => {
    const validation = validateGrid(defaultGrid);
    if (!validation.ok) {
      throw new Error(
        `defaultGrid invalid: ${validation.issues.map((i) => i.message).join("; ")}`,
      );
    }
    expect(validation.ok).toBe(true);
  });

  it("has no single-cell runs", () => {
    for (const run of runsOf(defaultGrid)) {
      expect(run.cells.length, `run of ${run.cells.length} cell(s)`).toBeGreaterThanOrEqual(2);
    }
  });

  it("has valid clue totals for every run", () => {
    for (const run of runsOf(defaultGrid)) {
      expect(
        isValidSum(run.cells.length, run.sum),
        `run of ${run.cells.length} totalling ${run.sum}`,
      ).toBe(true);
    }
  });

  it("starts empty (no digits pre-filled)", () => {
    const filled = defaultGrid.cells.filter(
      (cell) => cell.kind === "white" && cell.value != null,
    );
    expect(filled).toHaveLength(0);
  });

  it("uses a reasonable grid size and cell count", () => {
    expect(defaultGrid.width).toBeGreaterThanOrEqual(7);
    expect(defaultGrid.width).toBeLessThanOrEqual(9);
    const whites = defaultGrid.cells.filter((cell) => cell.kind === "white").length;
    expect(whites).toBeGreaterThan(30);
  });

  it("solves to a fully valid solution", () => {
    const result = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    expect(result.status).toBe("solved");
    expect(result.solution).toBeDefined();
    if (result.solution) {
      expect(isSolvedCorrectly(result.solution)).toBe(true);
    }
  });

  it("produces an explanation log that a learner can follow", () => {
    const result = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    expect(result.steps.length).toBeGreaterThan(3);
    expect(result.steps.length).toBeLessThan(120);
    expect(result.steps[result.steps.length - 1].kind).toBe("solved");
    result.steps.forEach((step, index) => expect(step.index).toBe(index));
  });

  it("does not flood the log with repeated eliminations on the same run", () => {
    const result = solveGrid(defaultGrid, { budgetMs: 5000, nodeCap: 60000 });
    for (let i = 1; i < result.steps.length; i++) {
      const previous = result.steps[i - 1];
      const current = result.steps[i];
      if (previous.kind !== "combo-elimination" || current.kind !== "combo-elimination") {
        continue;
      }
      expect(previous.run?.startIndex).not.toBe(current.run?.startIndex);
    }
  });
});
