export type CellKind = "white" | "black";

export interface Cell {
  kind: CellKind;
  across?: number | null;
  down?: number | null;
  value?: number | null;
}

export interface Grid {
  width: number;
  height: number;
  cells: Cell[];
}

export type Difficulty = "easy" | "medium" | "hard" | "expert";

export type RunDirection = "across" | "down";

export interface Run {
  direction: RunDirection;
  cells: number[];
  sum: number;
  startIndex: number;
}

export type StepKind =
  | "naked-single"
  | "hidden-single"
  | "combo-elimination"
  | "unique-combo"
  | "intersection"
  | "contradiction"
  | "guess"
  | "backtrack"
  | "invalid"
  | "solved";

export interface SolveStep {
  index: number;
  kind: StepKind;
  cell?: number;
  run?: Run;
  digits?: number[];
  eliminated?: number[];
  value?: number;
  reasonKey: string;
  reasonArgs?: Record<string, string | number>;
}

export type SolveErrorCode =
  | "EMPTY_GRID"
  | "BAD_DIMENSIONS"
  | "CLUE_OUT_OF_RANGE"
  | "RUN_TOO_LONG"
  | "RUN_SUM_IMPOSSIBLE"
  | "CONTRADICTORY_CLUES"
  | "NO_SOLUTION"
  | "TIMEOUT";

export interface SolveResult {
  status: "solved" | "invalid" | "unsolvable" | "timeout";
  solution?: Grid;
  steps: SolveStep[];
  errorCode?: SolveErrorCode;
  errorCell?: number;
  difficulty?: Difficulty;
  elapsedMs: number;
  techniqueCounts: Partial<Record<StepKind, number>>;
}
