import { describe, expect, it } from "vitest";
import type { Cell, Grid } from "../../src/lib/kakuro/types";
import { isSolvedCorrectly, solveGrid } from "../../src/lib/kakuro/solver";
import { runsOf, validateGrid } from "../../src/lib/kakuro/grid";

type Spec = Record<string, [number | null, number | null]>;

function buildGrid(width: number, height: number, clues: Spec): Grid {
  const cells: Cell[] = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const clue = clues[`${r},${c}`];
      if (clue) {
        cells.push({ kind: "black", across: clue[0], down: clue[1], value: null });
      } else {
        cells.push({ kind: "white", across: null, down: null, value: null });
      }
    }
  }
  return { width, height, cells };
}

function setBlack(grid: Grid, positions: [number, number][]): Grid {
  const cells = grid.cells.map((c) => ({ ...c }));
  for (const [r, c] of positions) cells[r * grid.width + c].kind = "black";
  return { ...grid, cells };
}

const val = (grid: Grid, r: number, c: number) => grid.cells[r * grid.width + c].value;

// 4x4 with a 2x2 white block, fully forced by unique combinations.
const TINY: Grid = setBlack(
  buildGrid(4, 4, {
    "0,1": [null, 4],
    "0,2": [null, 6],
    "1,0": [3, null],
    "2,0": [7, null],
  }),
  [
    [0, 0],
    [0, 3],
    [3, 0],
    [3, 1],
    [3, 2],
    [3, 3],
    [1, 3],
    [2, 3],
  ],
);

describe("tiny 4x4 puzzle", () => {
  it("has the expected run structure", () => {
    const runs = runsOf(TINY);
    const across = runs.filter((r) => r.direction === "across");
    const down = runs.filter((r) => r.direction === "down");
    expect(across).toHaveLength(2);
    expect(down).toHaveLength(2);
    expect(across.every((r) => r.cells.length === 2)).toBe(true);
    expect(down.every((r) => r.cells.length === 2)).toBe(true);
  });

  it("solves to the forced solution", () => {
    const result = solveGrid(TINY);
    expect(result.status).toBe("solved");
    expect(result.solution).toBeDefined();
    if (!result.solution) return;

    expect(val(result.solution, 1, 1)).toBe(1);
    expect(val(result.solution, 1, 2)).toBe(2);
    expect(val(result.solution, 2, 1)).toBe(3);
    expect(val(result.solution, 2, 2)).toBe(4);
    expect(isSolvedCorrectly(result.solution)).toBe(true);
  });

  it("produces an ordered step log ending in solved", () => {
    const result = solveGrid(TINY);
    expect(result.steps.length).toBeGreaterThan(0);
    expect(result.steps[result.steps.length - 1].kind).toBe("solved");
    result.steps.forEach((step, i) => expect(step.index).toBe(i));
    expect(result.steps.every((s) => typeof s.reasonKey === "string")).toBe(true);
  });

  it("assigns every white cell before finishing", () => {
    const result = solveGrid(TINY);
    const assigned = new Set(
      result.steps
        .filter(
          (s) =>
            s.kind === "naked-single" ||
            s.kind === "hidden-single" ||
            s.kind === "unique-combo" ||
            s.kind === "intersection" ||
            s.kind === "guess",
        )
        .filter((s) => s.value != null)
        .map((s) => s.cell),
    );
    const whites = TINY.cells
      .map((c, i) => (c.kind === "white" ? i : -1))
      .filter((i) => i >= 0);
    for (const white of whites) {
      expect(assigned.has(white)).toBe(true);
    }
  });

  it("is deterministic across runs", () => {
    const a = solveGrid(TINY);
    const b = solveGrid(TINY);
    expect(JSON.stringify(a.solution)).toBe(JSON.stringify(b.solution));
    expect(a.steps.length).toBe(b.steps.length);
    expect(a.difficulty).toBe(b.difficulty);
  });

  it("rates this trivial puzzle below expert and needs no guess", () => {
    const result = solveGrid(TINY);
    expect(result.difficulty).not.toBe("expert");
    expect(result.techniqueCounts.guess).toBeUndefined();
  });
});

describe("validation", () => {
  it("accepts a well-formed grid", () => {
    expect(validateGrid(TINY).ok).toBe(true);
  });

  it("rejects an all-black grid", () => {
    const grid: Grid = {
      width: 3,
      height: 3,
      cells: Array.from({ length: 9 }, () => ({
        kind: "black" as const,
        across: null,
        down: null,
        value: null,
      })),
    };
    const result = validateGrid(grid);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "EMPTY_GRID")).toBe(true);
  });

  it("rejects an out-of-range run sum", () => {
    const grid = setBlack(
      buildGrid(4, 4, {
        "0,1": [null, 40],
        "1,0": [3, null],
      }),
      [
        [0, 0],
        [0, 2],
        [0, 3],
        [1, 2],
        [1, 3],
        [2, 0],
        [2, 1],
        [2, 2],
        [2, 3],
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
      ],
    );
    const result = validateGrid(grid);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "RUN_SUM_IMPOSSIBLE")).toBe(true);
  });

  it("rejects a missing clue total", () => {
    const grid = setBlack(
      buildGrid(4, 4, {
        "0,1": [null, null],
        "1,0": [3, null],
        "0,2": [null, 6],
        "2,0": [7, null],
      }),
      [
        [0, 0],
        [0, 3],
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [1, 3],
        [2, 3],
      ],
    );
    const result = validateGrid(grid);
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "RUN_SUM_IMPOSSIBLE")).toBe(true);
  });

  it("returns unsolvable when two across runs share a cell with conflicting totals", () => {
    const cells: Cell[] = Array.from({ length: 9 }, (_, i) => ({
      kind: "white" as const,
      across: null,
      down: null,
      value: null,
    }));
    cells[0] = { kind: "black", across: 3, down: 3, value: null };
    cells[1] = { kind: "black", across: 3, down: null, value: null };
    cells[3] = { kind: "black", across: null, down: 3, value: null };
    const grid: Grid = { width: 3, height: 3, cells };

    const result = solveGrid(grid);
    expect(result.status === "unsolvable" || result.status === "invalid").toBe(true);
  });
});

describe("solver on generated puzzles", () => {
  it("solves a 6x6 puzzle produced by the generator", async () => {
    const { generatePuzzle } = await import("../../src/lib/kakuro/generate");
    // The generator now only returns grids that are unique and solve by
    // deduction alone, so it can legitimately return null when a short budget
    // runs out. Retry across seeds rather than assuming the first one lands.
    let puzzle = null;
    for (let index = 0; index < 6 && !puzzle; index++) {
      puzzle = generatePuzzle({
        width: 6,
        height: 6,
        difficulty: "easy",
        seed: `test-6x6-${index}`,
        attempts: 40,
      });
    }
    expect(puzzle, "generator produced no unique 6x6 in six seeds").not.toBeNull();
    if (!puzzle) return;

    const result = solveGrid(puzzle);
    expect(result.status).toBe("solved");
    if (result.solution) expect(isSolvedCorrectly(result.solution)).toBe(true);
  }, 60000);
});
