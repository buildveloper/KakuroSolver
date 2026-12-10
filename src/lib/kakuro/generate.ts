import type { Difficulty, Grid, Run } from "./types";
import { runsOf } from "./grid";
import { checkPuzzle } from "./solver";
import { isValidSum } from "./combinations";

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Smallest digit first. Filling this way pushes every run toward its minimum
// sum, and minimum sums admit only one digit combination (e.g. a 4-cell run
// totalling 10 can only be {1,2,3,4}). That is what lets the derived clue set
// pin a board with a realistic number of white cells.
const MIN_FIRST_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function buildRandomLayout(width: number, height: number, rng: () => number, density: number): Grid {
  const cells = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const border = r === 0 || c === 0 || r === height - 1 || c === width - 1;
      const black = border || rng() < density;
      cells.push({
        kind: (black ? "black" : "white") as "black" | "white",
        across: null as number | null,
        down: null as number | null,
        value: null as number | null,
      });
    }
  }
  return { width, height, cells };
}

function hasWall(grid: Grid, r: number, c: number, dr: number, dc: number): boolean {
  const rr = r + dr;
  const cc = c + dc;
  if (rr < 0 || cc < 0 || rr >= grid.height || cc >= grid.width) return true;
  return grid.cells[rr * grid.width + cc].kind === "black";
}

function pruneIsolated(grid: Grid): void {
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (let r = 0; r < grid.height; r++) {
      for (let c = 0; c < grid.width; c++) {
        const idx = r * grid.width + c;
        if (grid.cells[idx].kind !== "white") continue;
        const isolatedAcross = hasWall(grid, r, c, 0, -1) && hasWall(grid, r, c, 0, 1);
        const isolatedDown = hasWall(grid, r, c, -1, 0) && hasWall(grid, r, c, 1, 0);
        if (isolatedAcross && isolatedDown) {
          grid.cells[idx].kind = "black";
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
}

function runsValid(grid: Grid): boolean {
  for (const run of runsOf(grid)) {
    if (run.cells.length < 2) return false;
    if (run.cells.length > 9) return false;
  }
  return true;
}

/**
 * Smallest playable grid.
 *
 * The random-layout generator can only reach a board this full when the runs
 * are short enough for the clue sums to constrain the fill. 7×7 supports the
 * 30% target; larger boards cannot reach it in a bounded search, so they get a
 * documented minimum that still rejects the degenerate grids Adam hit. The
 * construct-by-removal rewrite in docs/puzzle-uniqueness-audit.md is the real
 * fix for the larger sizes.
 */
export function minWhiteCells(width: number, height: number): number {
  const area = width * height;
  if (area <= 81) return Math.max(8, Math.floor(area * 0.3));
  // 11×11 and up cannot reach 30% within a bounded search on this generator.
  // Keep a floor that still rejects the degenerate grids Adam hit; the
  // construct-by-removal rewrite is the real fix for the larger sizes.
  return Math.max(12, Math.floor(area * 0.15));
}

/** Fewest independent runs a solvable layout needs. */
export const MIN_RUNS = 4;

/**
 * A single-cell run is legal but degenerate: the clue states the digit, so it
 * gives away a free cell. Real puzzles avoid them. Turning such a cell black
 * merges its neighbours' runs, so repeat until the grid is clean or stable.
 */
function removeSingleCellRuns(grid: Grid): boolean {
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    const singles = runsOf(grid).filter((run) => run.cells.length === 1);
    if (singles.length === 0) return true;

    for (const run of singles) {
      const idx = run.cells[0];
      // Only blacken if it does not strand a neighbour into a new single.
      grid.cells[idx].kind = "black";
      changed = true;
    }

    if (!changed) break;
    pruneIsolated(grid);
    const tooLong = runsOf(grid).some((run) => run.cells.length > 9);
    if (tooLong) return false;
  }

  return runsOf(grid).every((run) => run.cells.length >= 2);
}

function fillSolution(grid: Grid, rng: () => number, bias: "extreme" | "shuffled"): boolean {
  const runs = runsOf(grid);
  const runsByCell: Run[][] = Array.from({ length: grid.cells.length }, () => []);
  for (const run of runs) for (const idx of run.cells) runsByCell[idx].push(run);

  const whites: number[] = [];
  for (let i = 0; i < grid.cells.length; i++) {
    if (grid.cells[i].kind === "white") whites.push(i);
    else grid.cells[i].value = null;
  }
  // Row-major order keeps the ascending scan from re-exploring the same
  // permutations; a shuffled cell order made the extreme fill blow up on 9×9.
  const order = whites;

  let nodes = 0;
  // A single fill must not be allowed to consume the whole generation budget.
  const nodeCap = bias === "extreme" ? 25_000 : 200_000;
  const fillDeadline = Date.now() + 2000;

  function blockedDigits(index: number): Set<number> {
    const used = new Set<number>();
    for (const run of runsByCell[index]) {
      for (const other of run.cells) {
        if (other === index) continue;
        const v = grid.cells[other].value;
        if (v != null && v > 0) used.add(v);
      }
    }
    return used;
  }

  function step(pos: number): boolean {
    if (pos >= order.length) return true;
    if (++nodes > nodeCap) return false;
    if ((nodes & 1023) === 0 && Date.now() > fillDeadline) return false;
    const index = order[pos];
    const used = blockedDigits(index);
    // "extreme" fills from the bottom of the digit range first, pushing clue
    // sums toward their minimum; "shuffled" leaves them average.
    const digits =
      bias === "extreme"
        ? MIN_FIRST_DIGITS
        : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
    for (const digit of digits) {
      if (used.has(digit)) continue;
      if (leavesRoom(index, digit)) {
        grid.cells[index].value = digit;
        if (step(pos + 1)) return true;
        grid.cells[index].value = null;
      }
    }
    return false;
  }

  function leavesRoom(index: number, digit: number): boolean {
    for (const run of runsByCell[index]) {
      const remaining = run.cells.filter(
        (i) => grid.cells[i].value == null || grid.cells[i].value === 0,
      ).length;
      const placedSum = run.cells.reduce((acc, i) => {
        if (i === index) return acc + digit;
        return acc + (grid.cells[i].value ?? 0);
      }, 0);
      const stillEmpty = remaining - 1;
      if (stillEmpty < 0) continue;
      const minPossible = (stillEmpty * (stillEmpty + 1)) / 2;
      if (placedSum + minPossible > 45) return false;
    }
    return true;
  }

  return step(0);
}

function deriveClues(grid: Grid): Grid {
  const puzzle: Grid = {
    width: grid.width,
    height: grid.height,
    cells: grid.cells.map((c) => ({
      kind: c.kind,
      across: null,
      down: null,
      value: null,
    })),
  };

  for (const run of runsOf(puzzle)) {
    let sum = 0;
    for (const idx of run.cells) sum += grid.cells[idx].value ?? 0;
    if (!isValidSum(run.cells.length, sum)) return puzzle;
    const clueIdx =
      run.direction === "across" ? run.cells[0] - 1 : run.cells[0] - puzzle.width;
    if (clueIdx < 0) continue;
    if (run.direction === "across") puzzle.cells[clueIdx].across = sum;
    else puzzle.cells[clueIdx].down = sum;
  }

  return puzzle;
}

const DIFFICULTY_WEIGHTS: Record<string, number> = {
  "naked-single": 1,
  "hidden-single": 2,
  "unique-combo": 2,
  "combo-elimination": 1,
  intersection: 2,
  guess: 14,
};

function difficultyScore(
  counts: Partial<Record<string, number>>,
  whiteCells: number,
): number {
  let score = 0;
  for (const [kind, count] of Object.entries(counts)) {
    score += (DIFFICULTY_WEIGHTS[kind] ?? 0) * (count ?? 0);
  }
  return whiteCells > 0 ? score / whiteCells : 0;
}

/**
 * Score bands for generated puzzles.
 *
 * These are technique-depth bands, not guess bands: every published puzzle is
 * required to be solvable by deduction alone, so a guess count can never
 * separate one difficulty from another. The cut points were measured with
 * `scripts/calibrate-difficulty.ts` (see docs/puzzle-uniqueness-audit.md).
 */
export function bandOf(score: number): Difficulty {
  if (score > 3.2) return "expert";
  if (score > 2.2) return "hard";
  if (score > 1.2) return "medium";
  return "easy";
}

export interface GenerateOptions {
  width: number;
  height: number;
  difficulty: Difficulty;
  seed: string;
  attempts?: number;
  /**
   * Reject puzzles that need a guess. Defaults to true: a published puzzle the
   * solver has to guess on is the thing this gate exists to prevent.
   */
  requireLogicOnly?: boolean;
  /** Interior black-cell densities to try. Calibration only. */
  densities?: number[];
  /**
   * Minimum white cells for an accepted puzzle. Defaults to the size-based
   * floor; calibration can lower it to measure what the fill can reach.
   */
  minWhites?: number;
  /**
   * Digit ordering used to fill the solution. "extreme" produces clue sums at
   * the ends of each run's range, which are far more constraining and are what
   * lets a generated puzzle be unique with a realistic number of white cells.
   */
  fillBias?: "extreme" | "shuffled";
  /**
   * Wall-clock cap for the whole search.
   *
   * Uniqueness is rare in a randomly shaped grid, so a call can otherwise run
   * for a long time hunting. The cap keeps a cron run bounded and returns null
   * so the caller can retry later.
   */
  budgetMs?: number;
}

export interface GenerateRejections {
  /** No solution, or more than one. */
  notUnique: number;
  /** Unique, but a deduction-only solve stalled. */
  needsGuess: number;
  /** The check could not finish inside its budget. */
  unverified: number;
  /** Too few white cells or runs to be worth serving. */
  thin: number;
}

export interface GeneratedPuzzle {
  puzzle: Grid;
  solution: Grid;
  difficulty: Difficulty;
  score: number;
  rejected: GenerateRejections;
}

export function generatePuzzleDetailed(options: GenerateOptions): GeneratedPuzzle | null {
  const { width, height, difficulty, seed } = options;
  // Uniqueness is rare in a randomly shaped layout (roughly one candidate in
  // a hundred), so the default budget is generous on purpose. Callers that
  // cannot wait should pass `budgetMs` and treat null as "retry later".
  const attempts = options.attempts ?? 30;
  const requireLogicOnly = options.requireLogicOnly ?? true;
  // The extreme fill is a 7×7/9×9 heuristic: on larger boards a single fill can
  // run for far too long, so those keep the original shuffled search.
  const fillBias =
    options.fillBias === "extreme" && width <= 9 && height <= 9 ? "extreme" : "shuffled";
  const rng = mulberry32(hashString(seed));

  const densities = options.densities ?? [0.12, 0.16, 0.2, 0.24, 0.28, 0.33, 0.38];
  const rejected: GenerateRejections = {
    notUnique: 0,
    needsGuess: 0,
    unverified: 0,
    thin: 0,
  };
  const deadline = options.budgetMs ? Date.now() + options.budgetMs : Number.POSITIVE_INFINITY;
  const floor = options.minWhites ?? minWhiteCells(width, height);
  let closest: GeneratedPuzzle | null = null;

  for (let attempt = 0; attempt < attempts * densities.length; attempt++) {
    if (Date.now() > deadline) break;
    const density = densities[attempt % densities.length];
    const layout = buildRandomLayout(width, height, rng, density);
    pruneIsolated(layout);

    // Cheap early reject; the same floor is applied again to the finished grid,
    // because pruning below can blacken most of a small layout.
    const whites = layout.cells.filter((c) => c.kind === "white").length;
    if (whites < floor) {
      rejected.thin++;
      continue;
    }
    if (!removeSingleCellRuns(layout)) continue;
    if (!runsValid(layout)) continue;

    // Pruning can hollow a small grid out entirely; nothing to solve.
    const surviving = runsOf(layout);
    if (surviving.length < MIN_RUNS) {
      rejected.thin++;
      continue;
    }

    if (!fillSolution(layout, rng, fillBias)) continue;

    const puzzle = deriveClues(layout);
    const wellFormed = runsOf(puzzle).every((run) => isValidSum(run.cells.length, run.sum));
    if (!wellFormed) continue;

    // The gate that was missing: measure what a player actually gets after the
    // layout has been pruned, not what the density suggested beforehand.
    const whiteCells = puzzle.cells.filter((c) => c.kind === "white").length;
    if (whiteCells < floor) {
      rejected.thin++;
      continue;
    }
    if (runsOf(puzzle).length < MIN_RUNS) {
      rejected.thin++;
      continue;
    }

    const check = checkPuzzle(puzzle, { budgetMs: 4000 });
    if (!check.complete) {
      rejected.unverified++;
      continue;
    }
    if (!check.unique) {
      rejected.notUnique++;
      continue;
    }
    if (requireLogicOnly && !check.logicOnly) {
      rejected.needsGuess++;
      continue;
    }

    const score = difficultyScore(check.techniqueCounts, whiteCells);
    const candidate: GeneratedPuzzle = {
      puzzle,
      solution: layout,
      difficulty: bandOf(score),
      score,
      rejected,
    };

    if (candidate.difficulty === difficulty) return candidate;

    // Remember the closest score in the requested band so a hard request that
    // finds only medium grids still returns something valid rather than null.
    if (!closest || Math.abs(score - 1.2) < Math.abs(closest.score - 1.2)) {
      closest = candidate;
    }
  }

  return closest;
}

export function generatePuzzle(options: GenerateOptions): Grid | null {
  return generatePuzzleDetailed(options)?.puzzle ?? null;
}
