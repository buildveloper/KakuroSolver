import type { Cell, Grid, Run, RunDirection, SolveErrorCode } from "./types";
import { isValidSum, maxSum, minSum } from "./combinations";

export function cellIndex(grid: Grid, row: number, col: number): number {
  return row * grid.width + col;
}

export function rowOf(grid: Grid, index: number): number {
  return Math.floor(index / grid.width);
}

export function colOf(grid: Grid, index: number): number {
  return index % grid.width;
}

export function isWhite(cell: Cell | undefined): boolean {
  return cell?.kind === "white";
}

export function createEmptyGrid(width: number, height: number): Grid {
  const cells: Cell[] = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const black = r === 0 || c === 0 || r === height - 1 || c === width - 1;
      cells.push({
        kind: black ? "black" : "white",
        across: null,
        down: null,
        value: null,
      });
    }
  }
  return { width, height, cells };
}

export function cloneGrid(grid: Grid): Grid {
  return {
    width: grid.width,
    height: grid.height,
    cells: grid.cells.map((c) => ({ ...c })),
  };
}

export interface RunLookup {
  across: (Run | null)[];
  down: (Run | null)[];
  runs: Run[];
}

export function runsOf(grid: Grid): Run[] {
  const runs: Run[] = [];

  for (let r = 0; r < grid.height; r++) {
    let start = -1;
    let runCells: number[] = [];
    for (let c = 0; c <= grid.width; c++) {
      const idx = c < grid.width ? cellIndex(grid, r, c) : -1;
      const white = idx >= 0 && isWhite(grid.cells[idx]);
      if (white) {
        if (start < 0) start = c;
        runCells.push(idx);
      } else if (runCells.length > 0) {
        const clueIdx = cellIndex(grid, r, start - 1);
        const clue = grid.cells[clueIdx];
        runs.push({
          direction: "across",
          cells: runCells,
          sum: clue?.across ?? 0,
          startIndex: clueIdx,
        });
        start = -1;
        runCells = [];
      }
    }
  }

  for (let c = 0; c < grid.width; c++) {
    let start = -1;
    let runCells: number[] = [];
    for (let r = 0; r <= grid.height; r++) {
      const idx = r < grid.height ? cellIndex(grid, r, c) : -1;
      const white = idx >= 0 && isWhite(grid.cells[idx]);
      if (white) {
        if (start < 0) start = r;
        runCells.push(idx);
      } else if (runCells.length > 0) {
        const clueIdx = cellIndex(grid, start - 1, c);
        const clue = grid.cells[clueIdx];
        runs.push({
          direction: "down",
          cells: runCells,
          sum: clue?.down ?? 0,
          startIndex: clueIdx,
        });
        start = -1;
        runCells = [];
      }
    }
  }

  return runs;
}

export function runLookup(grid: Grid): RunLookup {
  const across: (Run | null)[] = new Array(grid.cells.length).fill(null);
  const down: (Run | null)[] = new Array(grid.cells.length).fill(null);
  const runs = runsOf(grid);

  for (const run of runs) {
    if (run.cells.length === 1) {
      if (run.direction === "across") across[run.cells[0]] = run;
      else down[run.cells[0]] = run;
      continue;
    }
    for (let i = 0; i < run.cells.length; i++) {
      if (run.direction === "across") across[run.cells[i]] = run;
      else down[run.cells[i]] = run;
    }
  }

  return { across, down, runs };
}

export function runsAt(lookup: RunLookup, index: number): Run[] {
  const result: Run[] = [];
  const a = lookup.across[index];
  const d = lookup.down[index];
  if (a) result.push(a);
  if (d) result.push(d);
  return result;
}

/** The across and/or down runs owned by a black clue cell. */
export function runsForClue(grid: Grid, clueIndex: number): Run[] {
  return runsOf(grid).filter((run) => run.startIndex === clueIndex);
}

export function runLabel(run: Run, grid: Grid): string {
  const r = rowOf(grid, run.cells[0]);
  const c = colOf(grid, run.cells[0]);
  return `${run.direction === "across" ? "Across" : "Down"} ${r + 1},${c + 1}`;
}

export interface ValidationIssue {
  code: SolveErrorCode;
  /** Discriminates the specific message for a `code` that covers several cases. */
  reason:
    | "BAD_DIMENSIONS"
    | "EMPTY_GRID"
    | "RUN_TOO_LONG"
    | "RUN_NO_TOTAL"
    | "RUN_SUM_IMPOSSIBLE"
    | "MISSING_ACROSS"
    | "MISSING_DOWN";
  params?: Record<string, string | number>;
  /** English fallback. The UI renders `validation.*` from `reason` instead. */
  message: string;
  cell?: number;
  run?: Run;
}

export interface ValidationResult {
  ok: boolean;
  issues: ValidationIssue[];
}

export function validateGrid(grid: Grid): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (grid.width < 3 || grid.height < 3 || grid.width > 21 || grid.height > 21) {
    issues.push({
      code: "BAD_DIMENSIONS",
      reason: "BAD_DIMENSIONS",
      message: "Grid must be between 3x3 and 21x21.",
    });
    return { ok: false, issues };
  }

  if (!grid.cells.some((c) => c.kind === "white")) {
    issues.push({
      code: "EMPTY_GRID",
      reason: "EMPTY_GRID",
      message: "Grid has no white cells to solve.",
    });
    return { ok: false, issues };
  }

  const runs = runsOf(grid);

  for (const run of runs) {
    if (run.cells.length > 9) {
      issues.push({
        code: "RUN_TOO_LONG",
        reason: "RUN_TOO_LONG",
        message: "A run cannot be longer than 9 cells because digits 1-9 cannot repeat.",
        run,
        cell: run.startIndex,
      });
      continue;
    }

    if (run.sum === 0) {
      issues.push({
        code: "RUN_SUM_IMPOSSIBLE",
        reason: "RUN_NO_TOTAL",
        params: { direction: run.direction },
        message: `This ${run.direction} run has no clue total.`,
        run,
        cell: run.startIndex,
      });
      continue;
    }

    if (!isValidSum(run.cells.length, run.sum)) {
      issues.push({
        code: "RUN_SUM_IMPOSSIBLE",
        reason: "RUN_SUM_IMPOSSIBLE",
        params: {
          length: run.cells.length,
          sum: run.sum,
          min: minSum(run.cells.length),
          max: maxSum(run.cells.length),
        },
        message: `A ${run.cells.length}-cell run cannot total ${run.sum}. It must be between ${minSum(
          run.cells.length,
        )} and ${maxSum(run.cells.length)}.`,
        run,
        cell: run.startIndex,
      });
    }
  }

  for (let r = 0; r < grid.height; r++) {
    for (let c = 0; c < grid.width; c++) {
      const idx = cellIndex(grid, r, c);
      const cell = grid.cells[idx];
      if (cell.kind !== "black") continue;
      const hasAcrossNeighbor = c + 1 < grid.width && isWhite(grid.cells[cellIndex(grid, r, c + 1)]);
      const hasDownNeighbor = r + 1 < grid.height && isWhite(grid.cells[cellIndex(grid, r + 1, c)]);
      if (hasAcrossNeighbor && (cell.across == null || cell.across === 0)) {
        issues.push({
          code: "RUN_SUM_IMPOSSIBLE",
          reason: "MISSING_ACROSS",
          message: "Clue cell is missing its across total.",
          cell: idx,
        });
      }
      if (hasDownNeighbor && (cell.down == null || cell.down === 0)) {
        issues.push({
          code: "RUN_SUM_IMPOSSIBLE",
          reason: "MISSING_DOWN",
          message: "Clue cell is missing its down total.",
          cell: idx,
        });
      }
    }
  }

  return { ok: issues.length === 0, issues };
}

export function countRuns(grid: Grid, direction: RunDirection): number {
  return runsOf(grid).filter((r) => r.direction === direction).length;
}

export function whiteCellCount(grid: Grid): number {
  return grid.cells.filter((c) => c.kind === "white").length;
}

/**
 * Runs whose filled digits cannot be right: a duplicate, a wrong sum, or an
 * empty cell in a completed grid. Used to point at mistakes after Check without
 * revealing the answer.
 */
export function mismatchedRuns(grid: Grid): Run[] {
  const wrong: Run[] = [];
  for (const run of runsOf(grid)) {
    const seen = new Set<number>();
    let sum = 0;
    let duplicate = false;
    for (const idx of run.cells) {
      const value = grid.cells[idx].value;
      if (value == null) continue;
      if (seen.has(value)) duplicate = true;
      seen.add(value);
      sum += value;
    }
    if (duplicate || sum !== run.sum) wrong.push(run);
  }
  return wrong;
}
