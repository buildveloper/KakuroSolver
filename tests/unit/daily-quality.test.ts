import { describe, expect, it } from "vitest";
import { generatePuzzleDetailed, minWhiteCells } from "../../src/lib/kakuro/generate";
import { cloneGrid, runsOf } from "../../src/lib/kakuro/grid";
import type { Grid } from "../../src/lib/kakuro/types";

function whites(grid: Grid): number {
  return grid.cells.filter((cell) => cell.kind === "white").length;
}

describe("published-puzzle quality floor", () => {
  it("keeps the 30% target for the sizes the generator can reach it on", () => {
    // 7×7 is the size the broken daily used.
    expect(minWhiteCells(7, 7)).toBe(14);
    expect(minWhiteCells(9, 9)).toBe(24);
    // 11×11 cannot reach 30% in a bounded search; the floor still rejects the
    // degenerate grids Adam saw.
    expect(minWhiteCells(11, 11)).toBe(18);
    expect(minWhiteCells(5, 5)).toBe(8);
  });

  it("rejects the 7x7 daily that shipped with four white cells", () => {
    // The shape Adam reported: a 7x7 with a handful of survivors after pruning.
    const cells = Array.from({ length: 49 }, (_, index) => {
      const row = Math.floor(index / 7);
      const col = index % 7;
      const border = row === 0 || col === 0 || row === 6 || col === 6;
      const hole = row >= 2 && row <= 3 && col >= 2 && col <= 3;
      const kind = border || !hole ? "black" : "white";
      return {
        kind: kind as "white" | "black",
        across: null as number | null,
        down: null as number | null,
        value: null as number | null,
      };
    });
    const grid: Grid = { width: 7, height: 7, cells };
    expect(whites(grid)).toBe(4);
    expect(whites(grid)).toBeLessThan(minWhiteCells(grid.width, grid.height));
  });

  it("never publishes a generated 7x7 below the floor", () => {
    let checked = 0;
    for (let seed = 0; seed < 2; seed++) {
      const result = generatePuzzleDetailed({
        width: 7,
        height: 7,
        difficulty: "medium",
        seed: `quality-7-${seed}`,
        attempts: 2000,
        fillBias: "extreme",
        budgetMs: 20000,
      });
      if (!result) continue;
      checked++;
      expect(whites(result.puzzle)).toBeGreaterThanOrEqual(minWhiteCells(7, 7));
      expect(runsOf(result.puzzle).length).toBeGreaterThanOrEqual(4);
      // The stored solution must describe the same board as the puzzle.
      expect(whites(result.solution)).toBe(whites(result.puzzle));
    }
    // The daily depends on this size generating, so an empty result is a
    // regression, not a quiet skip.
    expect(checked).toBeGreaterThan(0);
  });

  it("keeps a valid puzzle untouched when cloned for comparison", () => {
    const grid: Grid = { width: 7, height: 7, cells: [] };
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 7; col++) {
        const border = row === 0 || col === 0 || row === 6 || col === 6;
        grid.cells.push({
          kind: border ? "black" : "white",
          across: null,
          down: null,
          value: null,
        });
      }
    }
    expect(whites(cloneGrid(grid))).toBe(25);
  });
});
