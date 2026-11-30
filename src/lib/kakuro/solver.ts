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
): Difficulty {
  const guesses = counts.guess ?? 0;
  if (guesses >= 3) return "expert";
  if (guesses >= 1) return "hard";

  let score = 0;
  for (const [kind, count] of Object.entries(counts) as [StepKind, number][]) {
    score += (DIFFICULTY_WEIGHTS[kind] ?? 0) * count;
  }
  const perCell = whiteCells > 0 ? score / whiteCells : 0;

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
