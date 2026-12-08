import type {
  Difficulty,
  Grid,
  Run,
  SolveErrorCode,
  SolveResult,
  SolveStep,
  StepKind,
} from "./types";
import { combinationMasks } from "./combinations";
import { runsOf } from "./grid";

const ALL_DIGITS = 0b111111111;

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function bits(mask: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << (d - 1))) out.push(d);
  return out;
}

function popcount(mask: number): number {
  let n = 0;
  let m = mask;
  while (m) {
    m &= m - 1;
    n++;
  }
  return n;
}

const bitOf = (digit: number) => 1 << (digit - 1);

interface Context {
  grid: Grid;
  runs: Run[];
  runsByCell: Run[][];
  values: Int8Array;
  candidates: Int32Array;
  steps: SolveStep[];
  record: boolean;
  techCounts: Partial<Record<StepKind, number>>;
  nodes: number;
  nodeCap: number;
  deadline: number;
  aborted: boolean;
  contradiction: boolean;
}

function createContext(
  grid: Grid,
  record: boolean,
  deadlineMs: number,
  nodeCap: number,
): Context {
  const values = new Int8Array(grid.cells.length);
  const candidates = new Int32Array(grid.cells.length);
  for (let i = 0; i < grid.cells.length; i++) {
    const cell = grid.cells[i];
    if (cell.kind === "white") {
      values[i] = cell.value ?? 0;
      candidates[i] = cell.value ? bitOf(cell.value) : ALL_DIGITS;
    }
  }

  const runs = runsOf(grid);
  const runsByCell: Run[][] = Array.from({ length: grid.cells.length }, () => []);
  for (const run of runs) {
    for (const idx of run.cells) runsByCell[idx].push(run);
  }

  return {
    grid,
    runs,
    runsByCell,
    values,
    candidates,
    steps: [],
    record,
    techCounts: {},
    nodes: 0,
    nodeCap,
    deadline: now() + deadlineMs,
    aborted: false,
    contradiction: false,
  };
}

function pushStep(ctx: Context, step: Omit<SolveStep, "index">): void {
  if (!ctx.record) return;
  ctx.steps.push({ ...step, index: ctx.steps.length });
  ctx.techCounts[step.kind] = (ctx.techCounts[step.kind] ?? 0) + 1;
}

function assign(ctx: Context, index: number, value: number): void {
  if (ctx.values[index] === value) return;
  if (ctx.values[index] !== 0 && ctx.values[index] !== value) {
    ctx.contradiction = true;
    return;
  }

  ctx.values[index] = value;
  ctx.candidates[index] = bitOf(value);

  for (const run of ctx.runsByCell[index]) {
    for (const other of run.cells) {
      if (other === index) continue;
      if (ctx.values[other] !== 0) {
        if (ctx.values[other] === value) {
          ctx.contradiction = true;
          return;
        }
        continue;
      }
      ctx.candidates[other] &= ~bitOf(value);
      if (ctx.candidates[other] === 0) {
        ctx.contradiction = true;
        return;
      }
    }
  }
}

function validMasks(ctx: Context, run: Run): number[] {
  const all = combinationMasks(run.cells.length, run.sum);
  if (all.length === 0) return [];
  const out: number[] = [];
  for (const mask of all) {
    let ok = true;
    for (const idx of run.cells) {
      const v = ctx.values[idx];
      if (v !== 0) {
        if (!(mask & bitOf(v))) {
          ok = false;
          break;
        }
      } else if ((ctx.candidates[idx] & mask) === 0) {
        ok = false;
        break;
      }
    }
    if (ok) out.push(mask);
  }
  return out;
}

function propagate(ctx: Context): "ok" | "contradiction" {
  let changed = true;
  let guard = 0;

  while (changed) {
    changed = false;
    if (ctx.contradiction) return "contradiction";
    if (now() > ctx.deadline) {
      ctx.aborted = true;
      return "contradiction";
    }
    if (++guard > 500) break;

    // Intersection pass: a crossing cell must satisfy both its across run and
    // its down run, so its candidate mask is the union of each direction's
    // surviving digits, intersected. This is the highest-yield deduction in
    // Kakuro and without it the solver mislabels resolvable cells as guesses.
    const acrossUnion = new Int32Array(ctx.grid.cells.length);
    const downUnion = new Int32Array(ctx.grid.cells.length);
    let intersectionChanged = false;

    for (const run of ctx.runs) {
      const masks = validMasks(ctx, run);
      if (masks.length === 0) {
        ctx.contradiction = true;
        return "contradiction";
      }
      let union = 0;
      for (const mask of masks) union |= mask;
      const target = run.direction === "across" ? acrossUnion : downUnion;
      for (const idx of run.cells) target[idx] |= union;
    }

    for (let i = 0; i < ctx.grid.cells.length; i++) {
      if (ctx.grid.cells[i].kind !== "white") continue;
      if (ctx.values[i] !== 0) continue;
      const a = acrossUnion[i] || ALL_DIGITS;
      const d = downUnion[i] || ALL_DIGITS;
      const allowed = ctx.candidates[i] & a & d;
      if (allowed === 0) {
        ctx.contradiction = true;
        return "contradiction";
      }
      if (allowed !== ctx.candidates[i]) {
        const removed = ctx.candidates[i] & ~allowed;
        ctx.candidates[i] = allowed;
        changed = true;
        intersectionChanged = true;
        if (removed !== 0) {
          pushStep(ctx, {
            kind: "intersection",
            cell: i,
            eliminated: bits(removed),
            reasonKey: "step.intersection",
          });
        }
        if (popcount(allowed) === 1) {
          const digit = bits(allowed)[0];
          assign(ctx, i, digit);
          if (ctx.contradiction) return "contradiction";
          pushStep(ctx, {
            kind: "intersection",
            cell: i,
            digits: [digit],
            value: digit,
            reasonKey: "step.intersectionPlace",
            reasonArgs: { digit },
          });
        }
      }
    }

    if (intersectionChanged) continue;

    for (const run of ctx.runs) {
      const masks = validMasks(ctx, run);
      if (masks.length === 0) {
        ctx.contradiction = true;
        return "contradiction";
      }

      const placed = new Set<number>();
      for (const idx of run.cells) {
        const v = ctx.values[idx];
        if (v !== 0) {
          if (placed.has(v)) {
            ctx.contradiction = true;
            return "contradiction";
          }
          placed.add(v);
        }
      }

      let union = 0;
      for (const mask of masks) union |= mask;

      const single = masks.length === 1;

      for (const idx of run.cells) {
        if (ctx.values[idx] !== 0) continue;

        let allowed = ctx.candidates[idx];
        if (single) allowed &= masks[0];

        for (const d of placed) allowed &= ~bitOf(d);
        allowed &= union;

        if (allowed === 0) {
          ctx.contradiction = true;
          return "contradiction";
        }

        if (allowed !== ctx.candidates[idx]) {
          const removed = ctx.candidates[idx] & ~allowed;
          ctx.candidates[idx] = allowed;
          changed = true;
          if (removed !== 0) {
            pushStep(ctx, {
              kind: "combo-elimination",
              cell: idx,
              run,
              eliminated: bits(removed),
              reasonKey: "step.comboElimination",
              reasonArgs: { len: run.cells.length, sum: run.sum },
            });
          }
        }

        if (popcount(allowed) === 1) {
          const digit = bits(allowed)[0];
          if (placed.has(digit)) continue;
          assign(ctx, idx, digit);
          if (ctx.contradiction) return "contradiction";
          placed.add(digit);
          changed = true;
          pushStep(ctx, {
            kind: single ? "unique-combo" : "naked-single",
            cell: idx,
            run,
            digits: [digit],
            value: digit,
            reasonKey: single ? "step.uniqueComboAssign" : "step.nakedSingle",
            reasonArgs: { digit, len: run.cells.length, sum: run.sum },
          });
        }
      }

      for (let d = 1; d <= 9; d++) {
        if (placed.has(d)) continue;
        if (!(union & bitOf(d))) continue;
        let holder = -1;
        let holders = 0;
        for (const idx of run.cells) {
          if (ctx.values[idx] !== 0) continue;
          if (ctx.candidates[idx] & bitOf(d)) {
            holder = idx;
            holders++;
            if (holders > 1) break;
          }
        }
        if (holders === 1 && holder >= 0) {
          assign(ctx, holder, d);
          if (ctx.contradiction) return "contradiction";
          placed.add(d);
          changed = true;
          pushStep(ctx, {
            kind: "hidden-single",
            cell: holder,
            run,
            digits: [d],
            value: d,
            reasonKey: "step.hiddenSingle",
            reasonArgs: { digit: d, len: run.cells.length, sum: run.sum },
          });
        }
      }
    }
  }

  return ctx.contradiction ? "contradiction" : "ok";
}

function pickCell(ctx: Context): number {
  let best = -1;
  let bestCount = 10;
  for (let i = 0; i < ctx.grid.cells.length; i++) {
    if (ctx.grid.cells[i].kind !== "white") continue;
    if (ctx.values[i] !== 0) continue;
    const count = popcount(ctx.candidates[i]);
    if (count < bestCount) {
      bestCount = count;
      best = i;
      if (count === 2) break;
    }
  }
  return best;
}

function isComplete(ctx: Context): boolean {
  for (let i = 0; i < ctx.grid.cells.length; i++) {
    if (ctx.grid.cells[i].kind === "white" && ctx.values[i] === 0) return false;
  }
  return true;
}

function cloneState(ctx: Context): { values: Int8Array; candidates: Int32Array } {
  return { values: Int8Array.from(ctx.values), candidates: Int32Array.from(ctx.candidates) };
}

function restoreState(
  ctx: Context,
  snapshot: { values: Int8Array; candidates: Int32Array },
): void {
  ctx.values = Int8Array.from(snapshot.values);
  ctx.candidates = Int32Array.from(snapshot.candidates);
  ctx.contradiction = false;
}

function search(ctx: Context): boolean {
  if (ctx.aborted) return false;
  if (++ctx.nodes > ctx.nodeCap) {
    ctx.aborted = true;
    return false;
  }

  if (propagate(ctx) === "contradiction") return false;
  if (isComplete(ctx)) return true;

  const cell = pickCell(ctx);
  if (cell < 0) return false;

  for (const digit of bits(ctx.candidates[cell])) {
    const snapshot = cloneState(ctx);
    assign(ctx, cell, digit);
    if (!ctx.contradiction && search(ctx)) return true;
    restoreState(ctx, snapshot);
    if (ctx.aborted) return false;
  }

  return false;
}

const DIFFICULTY_WEIGHTS: Record<StepKind, number> = {
  "naked-single": 0.5,
  "hidden-single": 2,
  "unique-combo": 0.5,
  "combo-elimination": 0.2,
  intersection: 2,
  contradiction: 6,
  guess: 14,
  backtrack: 8,
  invalid: 0,
  solved: 0,
};

export function rateDifficulty(
  counts: Partial<Record<StepKind, number>>,
  whiteCells: number,
  options: { guessFree?: boolean } = {},
): Difficulty {
  let score = 0;
  for (const [kind, count] of Object.entries(counts) as [StepKind, number][]) {
    score += (DIFFICULTY_WEIGHTS[kind] ?? 0) * count;
  }
  const perCell = whiteCells > 0 ? score / whiteCells : 0;

  // Generated puzzles are never allowed to need a guess, so the guess tiers
  // would cap every one of them at "medium". Their ladder is technique depth.
  if (options.guessFree) {
    if (perCell > 3.2) return "expert";
    if (perCell > 2.2) return "hard";
    if (perCell >= 1.2) return "medium";
    return "easy";
  }

  const guesses = counts.guess ?? 0;
  if (guesses >= 3) return "expert";
  if (guesses >= 1) return "hard";

  const needsAdvanced =
    (counts["hidden-single"] ?? 0) > 0 ||
    (counts.intersection ?? 0) > 0 ||
    (counts.contradiction ?? 0) > 0;

  if (needsAdvanced || perCell >= 1.8) return "medium";
  return "easy";
}

/**
 * Candidate-trimming produces many near-identical eliminations in a row.
 * Collapse consecutive eliminations on the same run into one step so the log
 * reads as a sequence of deductions rather than a diff.
 */
function coalesceSteps(steps: SolveStep[]): SolveStep[] {
  const out: SolveStep[] = [];

  for (const step of steps) {
    const previous = out[out.length - 1];

    if (
      step.kind === "combo-elimination" &&
      previous?.kind === "combo-elimination" &&
      previous.run !== undefined &&
      step.run !== undefined &&
      previous.run.direction === step.run.direction &&
      previous.run.startIndex === step.run.startIndex
    ) {
      const merged = new Set([...(previous.eliminated ?? []), ...(step.eliminated ?? [])]);
      out[out.length - 1] = {
        ...previous,
        eliminated: [...merged].sort((a, b) => a - b),
        cell: undefined,
      };
      continue;
    }

    out.push(step);
  }

  return out.map((step, index) => ({ ...step, index }));
}

function explain(grid: Grid, budgetMs: number): {
  steps: SolveStep[];
  techniqueCounts: Partial<Record<StepKind, number>>;
} {
  const work = createContext(grid, true, budgetMs, 50000);
  let guard = 0;

  while (!isComplete(work) && guard++ < 5000) {
    const status = propagate(work);
    if (status === "contradiction") break;
    if (isComplete(work)) break;

    const cell = pickCell(work);
    if (cell < 0) break;
    const options = bits(work.candidates[cell]);
    if (options.length === 0) break;

    const digit = options[0];
    assign(work, cell, digit);
    if (work.contradiction) break;

    pushStep(work, {
      kind: "guess",
      cell,
      digits: [digit],
      value: digit,
      reasonKey: "step.guess",
      reasonArgs: { digit },
    });
  }

  const steps = coalesceSteps(work.steps);

  // Count from the coalesced log so the numbers on screen match what a reader
  // can actually count.
  const counts: Partial<Record<StepKind, number>> = {};
  for (const step of steps) {
    if (step.kind === "solved") continue;
    counts[step.kind] = (counts[step.kind] ?? 0) + 1;
  }

  steps.push({ index: steps.length, kind: "solved", reasonKey: "step.solved" });

  return { steps, techniqueCounts: counts };
}

function failure(
  code: SolveErrorCode,
  elapsedMs: number,
  cell?: number,
): SolveResult {
  return {
    status: code === "TIMEOUT" ? "timeout" : code === "NO_SOLUTION" ? "unsolvable" : "invalid",
    steps: [],
    errorCode: code,
    errorCell: cell,
    elapsedMs,
    techniqueCounts: {},
  };
}

export interface SolveOptions {
  budgetMs?: number;
  nodeCap?: number;
  explainSteps?: boolean;
}

export function solveGrid(grid: Grid, options: SolveOptions = {}): SolveResult {
  const started = now();
  const budgetMs = options.budgetMs ?? 2000;
  const nodeCap = options.nodeCap ?? 20000;
  const wantSteps = options.explainSteps ?? true;

  const ctx = createContext(grid, false, budgetMs, nodeCap);
  const solved = search(ctx);
  const elapsed = now() - started;

  if (ctx.aborted) return failure("TIMEOUT", elapsed);
  if (!solved) return failure("NO_SOLUTION", elapsed);

  const solution: Grid = {
    width: grid.width,
    height: grid.height,
    cells: grid.cells.map((cell, i) => ({
      ...cell,
      value: cell.kind === "white" ? ctx.values[i] : null,
    })),
  };

  const whiteCells = grid.cells.filter((c) => c.kind === "white").length;

  if (!wantSteps) {
    return {
      status: "solved",
      solution,
      steps: [],
      difficulty: rateDifficulty({}, whiteCells),
      elapsedMs: now() - started,
      techniqueCounts: {},
    };
  }

  const explained = explain(grid, budgetMs * 2);

  return {
    status: "solved",
    solution,
    steps: explained.steps,
    difficulty: rateDifficulty(explained.techniqueCounts, whiteCells),
    elapsedMs: now() - started,
    techniqueCounts: explained.techniqueCounts,
  };
}

export interface SolutionCount {
  /** Solutions found, or `limit` when more exist. */
  count: number;
  /** False when the search hit its budget before it could finish. */
  complete: boolean;
  elapsedMs: number;
}

/**
 * Counts solutions, stopping at `limit` (default 2 — enough to tell unique
 * from ambiguous).
 *
 * This is deliberately a separate, plain depth-first search over the run-sum
 * constraints rather than a reuse of `propagate()` above. The deduction engine
 * prunes candidates it has not proved unreachable, so using it to decide
 * "is this the only solution" can report a puzzle as unique when it is not —
 * verified against an independent brute-force counter on generated grids.
 * Counting has to be exhaustive or it is worthless, so it uses only the rule
 * every solver agrees on: distinct digits 1-9 per run, summing to the clue.
 *
 * `complete: false` means the node or time budget ran out. That must never be
 * read as "exactly one solution".
 */
export function countSolutions(
  grid: Grid,
  options: { limit?: number; budgetMs?: number; nodeCap?: number } = {},
): SolutionCount {
  const started = now();
  const limit = options.limit ?? 2;
  const budgetMs = options.budgetMs ?? 1500;
  const nodeCap = options.nodeCap ?? 2_000_000;
  const deadline = started + budgetMs;

  const runs = runsOf(grid);
  const runsByCell: number[][] = Array.from({ length: grid.cells.length }, () => []);
  for (let r = 0; r < runs.length; r++) {
    for (const index of runs[r].cells) runsByCell[index].push(r);
  }

  const values = new Int8Array(grid.cells.length);
  for (let index = 0; index < grid.cells.length; index++) {
    const cell = grid.cells[index];
    if (cell.kind === "white") values[index] = cell.value ?? 0;
  }

  const whites: number[] = [];
  for (let index = 0; index < grid.cells.length; index++) {
    if (grid.cells[index].kind === "white" && values[index] === 0) whites.push(index);
  }

  let found = 0;
  let nodes = 0;
  let aborted = false;

  /** Smallest total `k` distinct unused digits can make. */
  const minFor = (k: number) => (k * (k + 1)) / 2;

  /** Largest total `k` distinct unused digits can make. */
  const maxFor = (k: number, used: Set<number>) => {
    let total = 0;
    let taken = 0;
    for (let digit = 9; digit >= 1 && taken < k; digit--) {
      if (used.has(digit)) continue;
      total += digit;
      taken++;
    }
    return taken === k ? total : -1;
  };

  /** True when partial assignments still leave every run reachable. */
  const reachable = (cellIndex: number): boolean => {
    for (const runIndex of runsByCell[cellIndex]) {
      const run = runs[runIndex];
      const used = new Set<number>();
      let placed = 0;
      let empty = 0;
      for (const index of run.cells) {
        const value = values[index];
        if (value === 0) {
          empty++;
          continue;
        }
        if (used.has(value)) return false;
        used.add(value);
        placed += value;
      }
      if (empty === 0) {
        if (placed !== run.sum) return false;
        continue;
      }
      if (placed >= run.sum) return false;
      const low = placed + minFor(empty);
      const high = placed + maxFor(empty, used);
      if (high < 0 || run.sum < low || run.sum > high) return false;
    }
    return true;
  };

  const step = (position: number): void => {
    if (found >= limit || aborted) return;
    if (++nodes > nodeCap || now() > deadline) {
      aborted = true;
      return;
    }
    if (position >= whites.length) {
      found++;
      return;
    }

    const index = whites[position];
    const used = new Set<number>();
    for (const runIndex of runsByCell[index]) {
      for (const other of runs[runIndex].cells) {
        if (other !== index && values[other] !== 0) used.add(values[other]);
      }
    }

    for (let digit = 1; digit <= 9; digit++) {
      if (used.has(digit)) continue;
      values[index] = digit;
      if (reachable(index)) step(position + 1);
      values[index] = 0;
      if (found >= limit || aborted) return;
    }
  };

  step(0);

  return { count: found, complete: !aborted, elapsedMs: now() - started };
}

export interface LogicOnlyResult {
  /** Every white cell was placed using deductions alone. */
  ok: boolean;
  /** False when the budget ran out before the deductions finished. */
  complete: boolean;
  techniqueCounts: Partial<Record<StepKind, number>>;
  elapsedMs: number;
}

/**
 * Solves with deductions only: propagate until the grid is complete or the
 * deduction set runs out. Reaching the budget is reported as a failure, never
 * as "needs no logic".
 */
export function solveLogicOnly(
  grid: Grid,
  options: { budgetMs?: number; nodeCap?: number } = {},
): LogicOnlyResult {
  const started = now();
  const ctx = createContext(
    grid,
    true,
    options.budgetMs ?? 1500,
    options.nodeCap ?? 50000,
  );

  const status = propagate(ctx);
  const complete = !ctx.aborted;
  const ok = status !== "contradiction" && complete && isComplete(ctx);

  return {
    ok,
    complete,
    techniqueCounts: ctx.techCounts,
    elapsedMs: now() - started,
  };
}

export interface PuzzleCheck {
  /** Solutions found, capped at `limit`. */
  solutions: number;
  /** Exactly one solution, and the search proved it. */
  unique: boolean;
  /** Solvable by single-cell and combination deductions alone. */
  logicOnly: boolean;
  guesses: number;
  difficulty?: Difficulty;
  techniqueCounts: Partial<Record<StepKind, number>>;
  /** False when either search ran out of budget, so the answers are unknown. */
  complete: boolean;
  elapsedMs: number;
}

/**
 * The publish gate for every generated or daily puzzle.
 *
 * A puzzle may only be served when it has exactly one solution and needs no
 * guessing. Anything the search could not finish is reported as failed rather
 * than assumed good.
 */
export function checkPuzzle(
  grid: Grid,
  options: { budgetMs?: number; limit?: number } = {},
): PuzzleCheck {
  const started = now();
  const budgetMs = options.budgetMs ?? 1500;

  const solutions = countSolutions(grid, { limit: options.limit ?? 2, budgetMs });
  const logic = solveLogicOnly(grid, { budgetMs });

  const whiteCells = grid.cells.filter((cell) => cell.kind === "white").length;
  const complete = solutions.complete && logic.complete;

  return {
    solutions: solutions.count,
    unique: complete && solutions.count === 1,
    logicOnly: complete && logic.ok,
    guesses: logic.techniqueCounts.guess ?? 0,
    difficulty:
      logic.ok && !logic.techniqueCounts.guess
        ? rateDifficulty(logic.techniqueCounts, whiteCells, { guessFree: true })
        : undefined,
    techniqueCounts: logic.techniqueCounts,
    complete,
    elapsedMs: now() - started,
  };
}

export function isSolvedCorrectly(grid: Grid): boolean {
  if (!grid.cells.every((c) => c.kind === "black" || (c.value ?? 0) > 0)) return false;
  for (const run of runsOf(grid)) {
    const seen = new Set<number>();
    let sum = 0;
    for (const idx of run.cells) {
      const v = grid.cells[idx].value ?? 0;
      if (v < 1 || v > 9) return false;
      if (seen.has(v)) return false;
      seen.add(v);
      sum += v;
    }
    if (run.sum !== 0 && sum !== run.sum) return false;
  }
  return true;
}

export function unavailableDigits(grid: Grid, index: number): number[] {
  if (grid.cells[index].kind !== "white") return [];
  const used = new Set<number>();
  for (const run of runsOf(grid)) {
    if (!run.cells.includes(index)) continue;
    for (const idx of run.cells) {
      if (idx === index) continue;
      const v = grid.cells[idx].value;
      if (v != null && v > 0) used.add(v);
    }
  }
  return [...used].sort((a, b) => a - b);
}
