import type { Difficulty } from "../kakuro/types";
import { MAX_POINTS } from "./catalog";
import type { PointsBreakdown, SolveAwardInput, WorldAchievementCode } from "./types";

export const DIFFICULTY_BASE: Record<Difficulty, number> = {
  easy: 50,
  medium: 90,
  hard: 140,
  expert: 210,
};

export const PAR_SECONDS_PER_CELL: Record<Difficulty, number> = {
  easy: 6,
  medium: 8,
  hard: 10,
  expert: 12,
};

export const MAX_PLAYABLE_CELLS = 441;

export function sanitizePlayableCells(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return Math.max(1, Math.min(MAX_PLAYABLE_CELLS, Math.floor(value)));
}

export function parSeconds(difficulty: Difficulty, playableCells: number): number {
  return 60 + playableCells * PAR_SECONDS_PER_CELL[difficulty];
}

export function calculateSolveAward(input: SolveAwardInput): PointsBreakdown {
  const difficulty: Difficulty =
    input.difficulty === "easy" ||
    input.difficulty === "medium" ||
    input.difficulty === "hard" ||
    input.difficulty === "expert"
      ? input.difficulty
      : "medium";
  const base = DIFFICULTY_BASE[difficulty];
  const cells = sanitizePlayableCells(input.playableCells);
  const size = cells == null ? 0 : Math.min(60, Math.floor(cells / 2));
  const subtotal = base + size;

  const seconds = Number.isFinite(input.seconds) ? Math.max(2, input.seconds) : 2;
  let speed = 0;
  if (cells != null && input.mode !== "legacy") {
    const par = parSeconds(difficulty, cells);
    if (seconds <= par) speed = Math.round(subtotal * 0.3);
    else if (seconds <= par * 1.5) speed = Math.round(subtotal * 0.15);
  }

  const hintsUsed = Math.max(0, Number(input.hintsUsed) || 0);
  const aiUsed = Math.max(0, Number(input.aiUsed) || 0);
  const noHint = hintsUsed === 0 && aiUsed === 0 ? Math.round(subtotal * 0.2) : 0;

  const todayDaily = input.mode === "daily" && input.isTodayDaily === true;
  const daily = todayDaily ? Math.round(subtotal * 0.5) : 0;

  const streakAfter = todayDaily
    ? Math.max(0, Math.floor(input.dailyStreakAfter ?? 0))
    : 0;
  const streak = todayDaily ? Math.min(streakAfter * 10, 100) : 0;

  const total = base + size + speed + noHint + daily + streak;

  return { base, size, subtotal, speed, noHint, daily, streak, total };
}

export interface AchievementEvaluationInput {
  mode: SolveAwardInput["mode"];
  dailyStreakAfter?: number | null;
  dailyStreakBest?: number | null;
  totalPoints: number;
  unlocked: readonly string[];
}

/**
 * Returns only the gamification-specific codes that became true. The legacy
 * seven achievements stay in `convex/stats.ts` so existing behaviour is intact.
 */
export function evaluateWorldAchievements(
  input: AchievementEvaluationInput,
): WorldAchievementCode[] {
  const unlocked = new Set(input.unlocked);
  const next: WorldAchievementCode[] = [];

  if (input.mode === "daily" && !unlocked.has("first-daily")) {
    next.push("first-daily");
  }

  const bestDailyStreak = Math.max(
    input.dailyStreakAfter ?? 0,
    input.dailyStreakBest ?? 0,
  );
  if (bestDailyStreak >= 7 && !unlocked.has("daily-7")) {
    next.push("daily-7");
  }

  if (input.totalPoints >= MAX_POINTS && !unlocked.has("world-complete")) {
    next.push("world-complete");
  }

  return next;
}
