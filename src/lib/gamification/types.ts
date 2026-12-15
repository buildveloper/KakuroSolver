import type { Difficulty } from "../kakuro/types";

export type DistrictId =
  | "landing"
  | "solar-row"
  | "civic-hill"
  | "powerworks"
  | "summit";

export type WorldBuildingId =
  | "streetlights"
  | "harbor-pier"
  | "solar-cottage"
  | "market-hall"
  | "wind-turbine"
  | "water-tower"
  | "workshop"
  | "library"
  | "observatory"
  | "energy-vault"
  | "great-bridge"
  | "geothermal-plant"
  | "research-lab"
  | "signal-tower"
  | "festival-hall"
  | "glass-conservatory"
  | "sky-beacon"
  | "aurora-citadel";

export type LegacyAchievementCode =
  | "first-solve"
  | "fast-5x5"
  | "streak-7"
  | "streak-30"
  | "expert-clear"
  | "no-hint"
  | "hundred-solves";

export type WorldAchievementCode =
  | LegacyAchievementCode
  | "first-daily"
  | "daily-7"
  | "world-complete";

export type AchievementCode = WorldAchievementCode;

export interface BuildingDefinition {
  id: WorldBuildingId;
  district: DistrictId;
  threshold: number;
}

export interface AchievementDefinition {
  code: WorldAchievementCode;
  color: string;
}

export interface LevelState {
  level: number;
  minPoints: number;
  nextLevelPoints: number | null;
  pointsIntoLevel: number;
  pointsForNextLevel: number;
  progress: number;
  isMax: boolean;
}

export interface WorldBuildingView {
  id: WorldBuildingId;
  district: DistrictId;
  threshold: number;
  powered: boolean;
}

export interface WorldAchievementView {
  code: WorldAchievementCode;
  unlocked: boolean;
  unlockedAt: number | null;
}

export interface WorldSnapshot {
  totalPoints: number;
  level: number;
  levelMinPoints: number;
  nextLevelPoints: number | null;
  levelProgress: number;
  pointsIntoLevel: number;
  pointsForNextLevel: number;
  maxLevel: boolean;
  dailyStreakCurrent: number;
  dailyStreakBest: number;
  lastDailyDateKey: string | null;
  poweredCount: number;
  totalBuildings: number;
  buildings: WorldBuildingView[];
  achievements: WorldAchievementView[];
  updatedAt: number | null;
}

export interface PointsBreakdown {
  base: number;
  size: number;
  subtotal: number;
  speed: number;
  noHint: number;
  daily: number;
  streak: number;
  total: number;
}

export type WorldAwardSource = "daily" | "custom" | "practice" | "legacy";

export type WorldAwardReason =
  | "already-claimed"
  | "practice-redirect"
  | "unreadable-grid"
  | "too-fast"
  | "unverified"
  | "skipped";

export interface WorldAwardAwarded {
  awarded: true;
  pointsEarned: number;
  breakdown: PointsBreakdown;
  snapshot: WorldSnapshot;
  newBuildingIds: WorldBuildingId[];
  newAchievementCodes: WorldAchievementCode[];
  previousLevel: number;
  newLevel: number;
  source: WorldAwardSource;
}

export interface WorldAwardSkipped {
  awarded: false;
  reason: WorldAwardReason;
  snapshot?: WorldSnapshot;
  newBuildingIds: [];
  newAchievementCodes: [];
}

export type WorldAwardReceipt = WorldAwardAwarded | WorldAwardSkipped;

export interface WorldAwardFeedback {
  awarded: boolean;
  reason?: WorldAwardReason;
  snapshot?: WorldSnapshot;
  pointsEarned?: number;
  breakdown?: PointsBreakdown;
  newBuildingIds?: WorldBuildingId[];
  newAchievementCodes?: WorldAchievementCode[];
  previousLevel?: number;
  newLevel?: number;
  source?: WorldAwardSource;
}

export interface SolveAwardInput {
  mode: WorldAwardSource;
  difficulty: Difficulty;
  playableCells?: number | null;
  seconds: number;
  hintsUsed: number;
  aiUsed: number;
  isTodayDaily?: boolean;
  dailyStreakAfter?: number;
}

export interface WorldProfileInput {
  totalPoints?: number;
  dailyStreakCurrent?: number;
  dailyStreakBest?: number;
  lastDailyDateKey?: string | null;
  updatedAt?: number | null;
}

export interface AchievementUnlockInput {
  code: string;
  unlockedAt: number;
}
