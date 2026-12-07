import { describe, expect, it } from "vitest";
import { combinationMasks } from "@/lib/kakuro/combinations";
import { createEmptyGrid } from "@/lib/kakuro/grid";
import {
  cluesChanged,
  filterMasksByKnownDigits,
  knownDigitsInRun,
  resetAllEliminations,
  resetRunEliminations,
  runKey,
  toggleEliminatedDigit,
  visibleMasks,
} from "@/lib/kakuro/eliminations";
import type { Grid, Run } from "@/lib/kakuro/types";

const run = (sum: number): Run => ({
  direction: "across",
  cells: [4, 5],
  sum,
  startIndex: 3,
});

const gridWith = (values: (number | null)[]): Grid => {
  const grid = createEmptyGrid(3, 3);
  values.forEach((value, index) => {
    grid.cells[4 + index] = { kind: "white", value };
  });
  return grid;
};

describe("clue run identity", () => {
  it("changes when the sum or length changes", () => {
    expect(runKey(run(3))).toBe("3:across:2:3");
    expect(runKey(run(3))).not.toBe(runKey(run(4)));
    expect(runKey(run(3))).not.toBe(runKey({ ...run(3), cells: [4, 5, 6] }));
  });
});

describe("known digits", () => {
  it("reads placed values from the run and preserves duplicates", () => {
    const grid = gridWith([1, 2]);
    expect(knownDigitsInRun(grid, run(3))).toEqual([1, 2]);

    const duplicate = gridWith([1, 1]);
    expect(knownDigitsInRun(duplicate, run(3))).toEqual([1, 1]);
  });

  it("ignores empty cells", () => {
    const grid = gridWith([null, 2]);
    expect(knownDigitsInRun(grid, run(3))).toEqual([2]);
  });
});

describe("filterMasksByKnownDigits", () => {
  const masks = combinationMasks(2, 10); // 1+9, 2+8, 3+7, 4+6

  it("returns every mask when no digit is known", () => {
    expect(filterMasksByKnownDigits(masks, [])).toEqual(masks);
  });

  it("keeps masks containing every known digit", () => {
    expect(filterMasksByKnownDigits(masks, [1]).map((m) => m)).toEqual(combinationMasks(2, 10).filter((m) => m & 1));
    expect(filterMasksByKnownDigits(masks, [1, 9])).toEqual([combinationMasks(2, 10).find((m) => (m & 1) && (m & 256))!]);
  });

  it("returns nothing for a digit that is not in any mask", () => {
    expect(filterMasksByKnownDigits(masks, [5])).toEqual([]);
  });

  it("returns nothing when the same digit is placed twice", () => {
    expect(filterMasksByKnownDigits(masks, [1, 1])).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const copy = [...masks];
    filterMasksByKnownDigits(masks, [1]);
    expect(masks).toEqual(copy);
  });
});

describe("elimination toggles", () => {
  it("adds, sorts and removes a digit without mutating the input", () => {
    const first = toggleEliminatedDigit({}, "a", 3);
    expect(first).toEqual({ a: [3] });

    const second = toggleEliminatedDigit(first, "a", 1);
    expect(second).toEqual({ a: [1, 3] });

    const third = toggleEliminatedDigit(second, "a", 3);
    expect(third).toEqual({ a: [1] });
    expect(first).toEqual({ a: [3] });
    expect(second).toEqual({ a: [1, 3] });
  });

  it("removes the key when the last digit is toggled off", () => {
    expect(toggleEliminatedDigit({ a: [1] }, "a", 1)).toEqual({});
  });

  it("resets one run and all runs", () => {
    const map = { a: [1], b: [2] };
    expect(resetRunEliminations(map, "a")).toEqual({ b: [2] });
    expect(map).toEqual({ a: [1], b: [2] });
    expect(resetAllEliminations()).toEqual({});
  });
});

describe("visibleMasks", () => {
  const masks = combinationMasks(2, 10);

  it("partitions masks by eliminated digits and counts the hidden ones", () => {
    const result = visibleMasks(masks, [1], false);
    expect(result.hiddenCount).toBe(1);
    expect(result.masks).toHaveLength(3);
    expect(result.masks.every((mask) => (mask & 1) === 0)).toBe(true);
  });

  it("shows every mask when showAll is enabled", () => {
    const result = visibleMasks(masks, [1], true);
    expect(result.hiddenCount).toBe(1);
    expect(result.masks).toEqual(masks);
  });

  it("hides nothing when no digit is eliminated", () => {
    expect(visibleMasks(masks, [], false)).toEqual({ masks, hiddenCount: 0 });
  });
});

describe("cluesChanged", () => {
  it("detects a clue edit and ignores a white-cell value edit", () => {
    const previous = createEmptyGrid(3, 3);
    previous.cells[0] = { kind: "black", across: 3, down: 4, value: null };
    const next = { ...previous, cells: previous.cells.map((cell) => ({ ...cell })) };

    next.cells[4] = { ...next.cells[4], value: 1 };
    expect(cluesChanged(previous, next)).toBe(false);

    next.cells[0] = { ...next.cells[0], across: 5 };
    expect(cluesChanged(previous, next)).toBe(true);
  });

  it("detects a size change", () => {
    expect(cluesChanged(createEmptyGrid(3, 3), createEmptyGrid(4, 4))).toBe(true);
  });
});
