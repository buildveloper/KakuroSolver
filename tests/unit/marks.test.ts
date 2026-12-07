import { describe, expect, it } from "vitest";
import type { Cell, Grid } from "@/lib/kakuro/types";
import { runLookup, runsOf } from "@/lib/kakuro/grid";
import { runKey, type EliminationMap } from "@/lib/kakuro/eliminations";
import { marksForRun, runCandidateDigits } from "@/lib/kakuro/marks";

const black = (patch: Partial<Cell> = {}): Cell => ({
  kind: "black",
  across: null,
  down: null,
  value: null,
  ...patch,
});

const white = (value: number | null = null): Cell => ({ kind: "white", value });

/**
 * 5x5. An across run (row 1, cells 6-8, sum 8) crosses a down run
 * (column 2, cells 7/12/17, sum 7) at cell 7.
 *
 *   across 3 cells, sum 8 -> {1,2,5} and {1,3,4} -> union {1,2,3,4,5}
 *   down   3 cells, sum 7 -> {1,2,4}              -> union {1,2,4}
 */
function buildGrid(overrides: Record<number, Cell> = {}): Grid {
  const cells: Cell[] = [
    black(), black(), black({ down: 7 }), black(), black(),
    black({ across: 8 }), white(), white(), white(), black(),
    black(), black(), white(), black(), black(),
    black(), black(), white(), black(), black(),
    black(), black(), black(), black(), black(),
  ];
  for (const [index, cell] of Object.entries(overrides)) {
    cells[Number(index)] = cell;
  }
  return { width: 5, height: 5, cells };
}

const runOf = (grid: Grid, direction: "across" | "down", sum: number) => {
  const run = runsOf(grid).find((candidate) => candidate.direction === direction && candidate.sum === sum);
  if (!run) throw new Error(`no ${direction} run summing to ${sum}`);
  return run;
};

describe("runCandidateDigits", () => {
  it("unions every digit that appears in a valid combination", () => {
    const grid = buildGrid();
    expect(runCandidateDigits(grid, runOf(grid, "across", 8))).toEqual([1, 2, 3, 4, 5]);
    expect(runCandidateDigits(grid, runOf(grid, "down", 7))).toEqual([1, 2, 4]);
  });

  it("narrows the union by digits already placed in the run", () => {
    const grid = buildGrid({ 8: white(3) });
    expect(runCandidateDigits(grid, runOf(grid, "across", 8))).toEqual([1, 3, 4]);
  });
});

describe("marksForRun", () => {
  it("shows only digits valid in both runs at an intersection", () => {
    const grid = buildGrid();
    const across = runOf(grid, "across", 8);
    const marks = marksForRun(grid, across, runLookup(grid), {});

    expect(marks[7].digits).toEqual([1, 2, 4]);
    expect(marks[6].digits).toEqual([1, 2, 3, 4, 5]);
    expect(marks[8].digits).toEqual([1, 2, 3, 4, 5]);
  });

  it("narrows an intersection further when a digit is placed in the run", () => {
    const grid = buildGrid({ 8: white(3) });
    const across = runOf(grid, "across", 8);
    const marks = marksForRun(grid, across, runLookup(grid), {});

    expect(marks[6].digits).toEqual([1, 3, 4]);
    expect(marks[7].digits).toEqual([1, 4]);
    expect(marks[8]).toBeUndefined();
  });

  it("omits cells that already hold a digit", () => {
    const grid = buildGrid({ 7: white(2) });
    const marks = marksForRun(grid, runOf(grid, "across", 8), runLookup(grid), {});
    expect(marks[7]).toBeUndefined();
  });

  it("marks digits ruled out of the selected run, on every cell that shows them", () => {
    const grid = buildGrid();
    const across = runOf(grid, "across", 8);
    const eliminations: EliminationMap = { [runKey(across)]: [4] };
    const marks = marksForRun(grid, across, runLookup(grid), eliminations);

    expect(marks[6]).toEqual({ digits: [1, 2, 3, 4, 5], struck: [4] });
    expect(marks[7]).toEqual({ digits: [1, 2, 4], struck: [4] });
    expect(marks[8]).toEqual({ digits: [1, 2, 3, 4, 5], struck: [4] });
  });

  it("ignores eliminations recorded against the crossing run", () => {
    const grid = buildGrid();
    const across = runOf(grid, "across", 8);
    const down = runOf(grid, "down", 7);
    const eliminations: EliminationMap = { [runKey(down)]: [1, 2, 4] };
    const marks = marksForRun(grid, across, runLookup(grid), eliminations);

    expect(marks[7]).toEqual({ digits: [1, 2, 4], struck: [] });
  });

  it("keeps struck marks visible even when no combination survives", () => {
    const grid = buildGrid();
    const down = runOf(grid, "down", 7);
    const eliminations: EliminationMap = { [runKey(down)]: [1, 2, 4] };
    const marks = marksForRun(grid, down, runLookup(grid), eliminations);

    expect(marks[7]).toEqual({ digits: [1, 2, 4], struck: [1, 2, 4] });
    expect(marks[12]).toEqual({ digits: [1, 2, 4], struck: [1, 2, 4] });
    expect(marks[17]).toEqual({ digits: [1, 2, 4], struck: [1, 2, 4] });
  });

  it("treats a clue with no valid masks as unconstraining", () => {
    const grid = buildGrid();
    // Cell 6's down clue is a single-cell run with no total, so it has no masks.
    const marks = marksForRun(grid, runOf(grid, "across", 8), runLookup(grid), {});
    expect(marks[6].digits).toEqual([1, 2, 3, 4, 5]);
  });

  it("does not mutate the grid or the elimination map", () => {
    const grid = buildGrid();
    const across = runOf(grid, "across", 8);
    const eliminations: EliminationMap = { [runKey(across)]: [1] };
    const gridSnapshot = JSON.stringify(grid);
    const eliminationSnapshot = JSON.stringify(eliminations);

    marksForRun(grid, across, runLookup(grid), eliminations);

    expect(JSON.stringify(grid)).toBe(gridSnapshot);
    expect(JSON.stringify(eliminations)).toBe(eliminationSnapshot);
  });
});
