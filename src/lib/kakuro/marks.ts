import type { Grid, Run } from "@/lib/kakuro/types";
import type { RunLookup } from "@/lib/kakuro/grid";
import { combinationMasks, maskToDigits } from "@/lib/kakuro/combinations";
import {
  filterMasksByKnownDigits,
  knownDigitsInRun,
  runKey,
  type EliminationMap,
} from "@/lib/kakuro/eliminations";

/** Candidate digits for one empty cell, plus the ones the visitor ruled out. */
export interface CellMarks {
  digits: number[];
  struck: number[];
}

/**
 * Every digit that can still appear somewhere in the run, given the digits
 * already placed. User eliminations are deliberately not applied: a ruled-out
 * digit has to stay visible so it can be restored with one click.
 */
export function runCandidateDigits(grid: Grid, run: Run): number[] {
  const masks = filterMasksByKnownDigits(
    combinationMasks(run.cells.length, run.sum),
    knownDigitsInRun(grid, run),
  );
  const digits = new Set<number>();
  for (const mask of masks) {
    for (const digit of maskToDigits(mask)) digits.add(digit);
  }
  return [...digits].sort((a, b) => a - b);
}

/**
 * Pencil marks for the empty cells of `run`.
 *
 * A cell in two runs only shows digits both runs allow. Ruled-out digits are
 * reported in `struck` rather than removed so the grid can offer "click again
 * to restore". Filled cells are omitted: a mark never covers a digit.
 */
export function marksForRun(
  grid: Grid,
  run: Run,
  lookup: RunLookup,
  eliminations: EliminationMap,
): Record<number, CellMarks> {
  const unions = new Map<string, number[]>();
  function unionOf(target: Run): number[] {
    const key = runKey(target);
    const cached = unions.get(key);
    if (cached) return cached;
    const digits = runCandidateDigits(grid, target);
    unions.set(key, digits);
    return digits;
  }

  const own = unionOf(run);
  const struck = new Set(eliminations[runKey(run)] ?? []);
  const marks: Record<number, CellMarks> = {};

  for (const index of run.cells) {
    if (grid.cells[index]?.value != null) continue;

    const crossing =
      run.direction === "across" ? lookup.down[index] : lookup.across[index];
    let digits = own;

    if (crossing) {
      const other = unionOf(crossing);
      // An unfinished clue has no valid masks yet. Treating it as unconstraining
      // keeps the selected run readable instead of blanking every cell.
      if (other.length > 0) digits = own.filter((digit) => other.includes(digit));
    }

    marks[index] = { digits, struck: digits.filter((digit) => struck.has(digit)) };
  }

  return marks;
}
