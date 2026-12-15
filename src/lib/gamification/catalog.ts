import type {
  AchievementDefinition,
  AchievementUnlockInput,
  BuildingDefinition,
  DistrictId,
  LevelState,
  WorldAchievementCode,
  WorldBuildingId,
  WorldProfileInput,
  WorldSnapshot,
} from "./types";

export const LEVEL_THRESHOLDS = [
  0, 150, 400, 750, 1200, 1800, 2600, 3600, 4800, 6500,
] as const;

export const MAX_POINTS = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];

export const DISTRICTS: readonly DistrictId[] = [
  "landing",
  "solar-row",
  "civic-hill",
  "powerworks",
  "summit",
];

export const BUILDINGS: readonly BuildingDefinition[] = [
  { id: "streetlights", district: "landing", threshold: 30 },
  { id: "harbor-pier", district: "landing", threshold: 90 },
  { id: "solar-cottage", district: "solar-row", threshold: 150 },
  { id: "market-hall", district: "solar-row", threshold: 230 },
  { id: "wind-turbine", district: "solar-row", threshold: 420 },
  { id: "water-tower", district: "solar-row", threshold: 520 },
  { id: "workshop", district: "solar-row", threshold: 650 },
  { id: "library", district: "civic-hill", threshold: 780 },
  { id: "observatory", district: "civic-hill", threshold: 950 },
  { id: "energy-vault", district: "civic-hill", threshold: 1220 },
  { id: "great-bridge", district: "civic-hill", threshold: 1450 },
  { id: "geothermal-plant", district: "powerworks", threshold: 1840 },
  { id: "research-lab", district: "powerworks", threshold: 2150 },
  { id: "signal-tower", district: "powerworks", threshold: 2660 },
  { id: "festival-hall", district: "powerworks", threshold: 3050 },
  { id: "glass-conservatory", district: "summit", threshold: 3880 },
  { id: "sky-beacon", district: "summit", threshold: 5200 },
  { id: "aurora-citadel", district: "summit", threshold: 6500 },
] as const;

export const BUILDING_IDS = BUILDINGS.map((building) => building.id) as WorldBuildingId[];

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  { code: "first-solve", color: "#d7884f" },
  { code: "first-daily", color: "#e6b85c" },
  { code: "no-hint", color: "#6fa892" },
  { code: "fast-5x5", color: "#d97b5f" },
  { code: "expert-clear", color: "#7d6aa8" },
  { code: "streak-7", color: "#d99a45" },
  { code: "daily-7", color: "#c9a24a" },
  { code: "streak-30", color: "#c06748" },
  { code: "world-complete", color: "#e4bd5f" },
  { code: "hundred-solves", color: "#5e8e86" },
] as const;

export const ACHIEVEMENT_CODES = ACHIEVEMENTS.map((item) => item.code);

export const DEMO_TOTAL_POINTS = 2050;

export const DEMO_ACHIEVEMENT_CODES: readonly WorldAchievementCode[] = [
  "first-solve",
  "first-daily",
  "no-hint",
  "fast-5x5",
  "streak-7",
];

export function computeLevel(totalPoints: number): LevelState {
  const points = Number.isFinite(totalPoints) ? Math.max(0, Math.floor(totalPoints)) : 0;

  let index = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (points >= LEVEL_THRESHOLDS[i]) index = i;
  }

  const minPoints = LEVEL_THRESHOLDS[index];
  const next = index + 1 < LEVEL_THRESHOLDS.length ? LEVEL_THRESHOLDS[index + 1] : null;
  const pointsIntoLevel = points - minPoints;
  const pointsForNextLevel = next == null ? 0 : next - minPoints;
  const progress = next == null ? 1 : Math.max(0, Math.min(1, pointsIntoLevel / pointsForNextLevel));

  return {
    level: index + 1,
    minPoints,
    nextLevelPoints: next,
    pointsIntoLevel,
    pointsForNextLevel,
    progress,
    isMax: next == null,
  };
}

export function poweredBuildingIds(totalPoints: number): WorldBuildingId[] {
  const points = Number.isFinite(totalPoints) ? Math.max(0, totalPoints) : 0;
  return BUILDINGS.filter((building) => points >= building.threshold).map(
    (building) => building.id,
  );
}

export function newlyPoweredBuildings(
  previousPoints: number,
  nextPoints: number,
): WorldBuildingId[] {
  return BUILDINGS.filter(
    (building) => previousPoints < building.threshold && nextPoints >= building.threshold,
  ).map((building) => building.id);
}

export function buildWorldSnapshot(
  profile: WorldProfileInput,
  unlocks: readonly AchievementUnlockInput[],
): WorldSnapshot {
  const totalPoints =
    profile.totalPoints != null && Number.isFinite(profile.totalPoints)
      ? Math.max(0, Math.floor(profile.totalPoints))
      : 0;
  const levelState = computeLevel(totalPoints);
  const unlockedAtByCode = new Map<string, number>();
  for (const item of unlocks) {
    const existing = unlockedAtByCode.get(item.code);
    if (existing == null || item.unlockedAt < existing) {
      unlockedAtByCode.set(item.code, item.unlockedAt);
    }
  }

  const buildings = BUILDINGS.map((building) => ({
    id: building.id,
    district: building.district,
    threshold: building.threshold,
    powered: totalPoints >= building.threshold,
  }));

  return {
    totalPoints,
    level: levelState.level,
    levelMinPoints: levelState.minPoints,
    nextLevelPoints: levelState.nextLevelPoints,
    levelProgress: levelState.progress,
    pointsIntoLevel: levelState.pointsIntoLevel,
    pointsForNextLevel: levelState.pointsForNextLevel,
    maxLevel: levelState.isMax,
    dailyStreakCurrent: Math.max(0, Math.floor(profile.dailyStreakCurrent ?? 0)),
    dailyStreakBest: Math.max(0, Math.floor(profile.dailyStreakBest ?? 0)),
    lastDailyDateKey: profile.lastDailyDateKey ?? null,
    poweredCount: buildings.filter((building) => building.powered).length,
    totalBuildings: buildings.length,
    buildings,
    achievements: ACHIEVEMENTS.map((achievement) => {
      const unlockedAt = unlockedAtByCode.get(achievement.code);
      return {
        code: achievement.code,
        unlocked: unlockedAt != null,
        unlockedAt: unlockedAt ?? null,
      };
    }),
    updatedAt: profile.updatedAt ?? null,
  };
}

export function buildDemoSnapshot(): WorldSnapshot {
  const unlockedAt = 1_760_000_000_000;
  return buildWorldSnapshot(
    {
      totalPoints: DEMO_TOTAL_POINTS,
      dailyStreakCurrent: 5,
      dailyStreakBest: 9,
      lastDailyDateKey: null,
      updatedAt: null,
    },
    DEMO_ACHIEVEMENT_CODES.map((code) => ({ code, unlockedAt })),
  );
}

export function isWorldBuildingId(value: string): value is WorldBuildingId {
  return (BUILDING_IDS as readonly string[]).includes(value);
}

export function knownAchievementCodes(codes: readonly string[]): WorldAchievementCode[] {
  const known = new Set<string>(ACHIEVEMENT_CODES);
  return ACHIEVEMENT_CODES.filter((code) => known.has(code) && codes.includes(code));
}
