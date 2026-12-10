import type { Grid } from "./types";

/**
 * White-cell digits in row-major order, which is the order a submitter sends
 * them in. Stored solutions keep a value on every white cell.
 */
export function whiteValues(grid: Grid): number[] {
  return grid.cells
    .filter((cell) => cell.kind === "white")
    .map((cell) => cell.value ?? 0);
}

/**
 * Compares a submitted filling against the stored solution. Any missing,
 * reordered, duplicated or extra digit fails; this is what stops a client from
 * claiming a solve it did not actually produce.
 */
export function matchesSolution(solution: Grid, values: number[]): boolean {
  const expected = whiteValues(solution);
  if (expected.length !== values.length) return false;
  return expected.every((value, index) => value === values[index]);
}
