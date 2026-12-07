import type { Grid, Run } from "@/lib/kakuro/types";
import { maskHas } from "@/lib/kakuro/combinations";

/** Stable identity for a clue run. Editing the sum/length creates a new key. */
export function runKey(run: Run): string {
  return `${run.startIndex}:${run.direction}:${run.cells.length}:${run.sum}`;
}

/** Digits already placed in the run, preserving duplicates for conflict checks. */
export function knownDigitsInRun(grid: Grid, run: Run): number[] {
  const digits: number[] = [];
  for (const index of run.cells) {
    const value = grid.cells[index]?.value;
    if (value != null) digits.push(value);
  }
  return digits;
}

/**
 * Keep only the combinations that contain every placed digit.
 * A duplicate placed digit is impossible in Kakuro, so it produces no matches.
 */
export function filterMasksByKnownDigits(masks: number[], knownDigits: number[]): number[] {
  if (knownDigits.length === 0) return [...masks];
  if (new Set(knownDigits).size !== knownDigits.length) return [];
  return masks.filter((mask) => knownDigits.every((digit) => maskHas(mask, digit)));
}

export function combinationHasEliminatedDigit(mask: number, eliminated: number[]): boolean {
  return eliminated.some((digit) => maskHas(mask, digit));
}

export type EliminationMap = Record<string, number[]>;

export function toggleEliminatedDigit(
  map: EliminationMap,
  key: string,
  digit: number,
): EliminationMap {
  const current = map[key] ?? [];
  const next = current.includes(digit)
    ? current.filter((value) => value !== digit)
    : [...current, digit].sort((a, b) => a - b);
  const copy = { ...map };
  if (next.length === 0) delete copy[key];
  else copy[key] = next;
  return copy;
}

export function resetRunEliminations(map: EliminationMap, key: string): EliminationMap {
  const copy = { ...map };
  delete copy[key];
  return copy;
}

export function resetAllEliminations(): EliminationMap {
  return {};
}

export function visibleMasks(
  masks: number[],
  eliminated: number[],
  showAll: boolean,
): { masks: number[]; hiddenCount: number } {
  if (eliminated.length === 0) return { masks: [...masks], hiddenCount: 0 };
  const visible = masks.filter((mask) => !combinationHasEliminatedDigit(mask, eliminated));
  const hiddenCount = masks.length - visible.length;
  return { masks: showAll ? [...masks] : visible, hiddenCount };
}

/** True when a clue total changed (used to reset pencil marks on a new puzzle). */
export function cluesChanged(previous: Grid, next: Grid): boolean {
  if (previous.width !== next.width || previous.height !== next.height) return true;
  if (previous.cells.length !== next.cells.length) return true;
  return previous.cells.some((cell, index) => {
    const other = next.cells[index];
    return cell.across !== other?.across || cell.down !== other?.down;
  });
}
