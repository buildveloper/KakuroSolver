import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENTS,
  BUILDINGS,
  DEMO_TOTAL_POINTS,
  MAX_POINTS,
  buildDemoSnapshot,
  buildWorldSnapshot,
  computeLevel,
  newlyPoweredBuildings,
  poweredBuildingIds,
} from "@/lib/gamification/catalog";
import {
  activeDailyStreak,
  isConsecutiveUtcDays,
  isDailyStreakActive,
  previousUtcDayKey,
  utcDayKeyFromMs,
} from "@/lib/gamification/dates";
import { inspectEncodedGrid, inspectGrid } from "@/lib/gamification/grid-insight";
import { calculateSolveAward, evaluateWorldAchievements } from "@/lib/gamification/scoring";
import { encodeGrid } from "@/lib/kakuro/encode";
import type { Grid } from "@/lib/kakuro/types";

function tinyGrid(values: (number | null)[] = []): Grid {
  const cells: Grid["cells"] = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const i = row * 4 + col;
      if (row === 0 || col === 0) {
        cells.push({
          kind: "black",
          across: row === 0 && col > 0 ? 3 : null,
          down: col === 0 && row > 0 ? 3 : null,
        });
      } else {
        cells.push({ kind: "white", value: values[i] ?? null });
      }
    }
  }
  return { width: 4, height: 4, cells };
}

describe("gamification catalog", () => {
  it("has 18 ordered buildings and 5 districts", () => {
    expect(BUILDINGS).toHaveLength(18);
    expect(new Set(BUILDINGS.map((building) => building.id)).size).toBe(18);
    expect(new Set(BUILDINGS.map((building) => building.district))).toEqual(
      new Set(["landing", "solar-row", "civic-hill", "powerworks", "summit"]),
    );
    for (let i = 1; i < BUILDINGS.length; i += 1) {
      expect(BUILDINGS[i].threshold).toBeGreaterThan(BUILDINGS[i - 1].threshold);
    }
    expect(BUILDINGS[BUILDINGS.length - 1].threshold).toBe(MAX_POINTS);
  });

  it("computes levels at every threshold and caps progress at 10", () => {
    expect(computeLevel(0)).toMatchObject({ level: 1, nextLevelPoints: 150, progress: 0 });
    expect(computeLevel(149).level).toBe(1);
    expect(computeLevel(150).level).toBe(2);
    expect(computeLevel(150).progress).toBe(0);
    expect(computeLevel(6499).level).toBe(9);
    expect(computeLevel(6500)).toMatchObject({ level: 10, isMax: true, progress: 1 });
    expect(computeLevel(99999).level).toBe(10);
  });

  it("derives powered buildings from points", () => {
    expect(poweredBuildingIds(0)).toEqual([]);
    expect(poweredBuildingIds(29)).toEqual([]);
    expect(poweredBuildingIds(30)).toEqual(["streetlights"]);
    expect(poweredBuildingIds(2050)).toHaveLength(12);
    expect(poweredBuildingIds(6500)).toHaveLength(18);
    expect(newlyPoweredBuildings(2050, 2150)).toEqual(["research-lab"]);
  });

  it("builds a complete snapshot and demo showcase", () => {
    const snapshot = buildWorldSnapshot(
      { totalPoints: 100, dailyStreakCurrent: 2, dailyStreakBest: 3, lastDailyDateKey: "2026-12-15", updatedAt: 10 },
      [{ code: "first-solve", unlockedAt: 9 }, { code: "unknown-code", unlockedAt: 9 }],
    );
    expect(snapshot.level).toBe(1);
    expect(snapshot.poweredCount).toBe(2);
    expect(snapshot.totalBuildings).toBe(18);
    expect(snapshot.achievements).toHaveLength(ACHIEVEMENTS.length);
    expect(snapshot.achievements.find((item) => item.code === "first-solve")).toEqual({
      code: "first-solve",
      unlocked: true,
      unlockedAt: 9,
    });
    expect(snapshot.achievements.filter((item) => item.unlocked)).toHaveLength(1);

    const demo = buildDemoSnapshot();
    expect(DEMO_TOTAL_POINTS).toBe(2050);
    expect(demo.poweredCount).toBe(12);
    expect(demo.achievements.some((item) => item.unlocked)).toBe(true);
  });
});

describe("gamification scoring", () => {
  it("calculates base, size, speed, no-hint, and totals deterministically", () => {
    const award = calculateSolveAward({
      mode: "custom",
      difficulty: "medium",
      playableCells: 40,
      seconds: 300,
      hintsUsed: 0,
      aiUsed: 0,
    });
    expect(award.base).toBe(90);
    expect(award.size).toBe(20);
    expect(award.subtotal).toBe(110);
    expect(award.speed).toBe(33);
    expect(award.noHint).toBe(22);
    expect(award.daily).toBe(0);
    expect(award.streak).toBe(0);
    expect(award.total).toBe(award.base + award.size + award.speed + award.noHint);
  });

  it("applies speed tiers and zeroes speed on slow solves", () => {
    const fast = calculateSolveAward({ mode: "custom", difficulty: "easy", playableCells: 10, seconds: 120, hintsUsed: 0, aiUsed: 0 });
    const mid = calculateSolveAward({ mode: "custom", difficulty: "easy", playableCells: 10, seconds: 180, hintsUsed: 0, aiUsed: 0 });
    const slow = calculateSolveAward({ mode: "custom", difficulty: "easy", playableCells: 10, seconds: 400, hintsUsed: 0, aiUsed: 0 });
    expect(fast.speed).toBeGreaterThan(mid.speed);
    expect(mid.speed).toBeGreaterThan(0);
    expect(slow.speed).toBe(0);
  });

  it("applies daily bonus and capped streak bonus only to today's daily", () => {
    const today = calculateSolveAward({
      mode: "daily",
      difficulty: "easy",
      playableCells: 10,
      seconds: 120,
      hintsUsed: 0,
      aiUsed: 0,
      isTodayDaily: true,
      dailyStreakAfter: 12,
    });
    expect(today.daily).toBe(Math.round(today.subtotal * 0.5));
    expect(today.streak).toBe(100);

    const archived = calculateSolveAward({
      mode: "daily",
      difficulty: "easy",
      playableCells: 10,
      seconds: 120,
      hintsUsed: 0,
      aiUsed: 0,
      isTodayDaily: false,
      dailyStreakAfter: 5,
    });
    expect(archived.daily).toBe(0);
    expect(archived.streak).toBe(0);

    const hinted = calculateSolveAward({
      mode: "practice",
      difficulty: "expert",
      playableCells: 80,
      seconds: 400,
      hintsUsed: 1,
      aiUsed: 0,
    });
    expect(hinted.noHint).toBe(0);
  });

  it("keeps legacy awards to base and no-hint", () => {
    const legacy = calculateSolveAward({
      mode: "legacy",
      difficulty: "hard",
      playableCells: null,
      seconds: 100,
      hintsUsed: 0,
      aiUsed: 0,
    });
    expect(legacy).toMatchObject({ base: 140, size: 0, speed: 0, noHint: 28, daily: 0, streak: 0, total: 168 });
  });

  it("evaluates new world achievements only once", () => {
    expect(
      evaluateWorldAchievements({ mode: "daily", dailyStreakAfter: 1, dailyStreakBest: 1, totalPoints: 100, unlocked: [] }),
    ).toEqual(["first-daily"]);
    expect(
      evaluateWorldAchievements({ mode: "daily", dailyStreakAfter: 7, dailyStreakBest: 7, totalPoints: 100, unlocked: ["first-daily"] }),
    ).toEqual(["daily-7"]);
    expect(
      evaluateWorldAchievements({ mode: "practice", dailyStreakAfter: 7, dailyStreakBest: 7, totalPoints: 6500, unlocked: ["first-daily", "daily-7"] }),
    ).toEqual(["world-complete"]);
    expect(
      evaluateWorldAchievements({ mode: "custom", totalPoints: 6500, unlocked: ["first-daily", "daily-7", "world-complete"] }),
    ).toEqual([]);
  });
});

describe("gamification dates", () => {
  it("handles UTC day keys, month boundaries, and leap years", () => {
    expect(utcDayKeyFromMs(Date.UTC(2026, 11, 15, 23, 59))).toBe("2026-12-15");
    expect(previousUtcDayKey("2026-03-01")).toBe("2026-02-28");
    expect(previousUtcDayKey("2024-03-01")).toBe("2024-02-29");
    expect(isConsecutiveUtcDays("2026-12-14", "2026-12-15")).toBe(true);
    expect(isConsecutiveUtcDays("2026-12-13", "2026-12-15")).toBe(false);
    expect(isDailyStreakActive("2026-12-14", "2026-12-15")).toBe(true);
    expect(isDailyStreakActive("2026-12-13", "2026-12-15")).toBe(false);
    expect(activeDailyStreak(5, "2026-12-13", "2026-12-15")).toBe(0);
    expect(activeDailyStreak(5, "2026-12-14", "2026-12-15")).toBe(5);
  });
});

describe("grid insight and signatures", () => {
  it("creates the same signature regardless of entered digits", () => {
    const empty = inspectGrid(tinyGrid());
    const solvedLike = inspectGrid(tinyGrid(new Array(16).fill(7)));
    expect(empty).toEqual(solvedLike);
    expect(empty.playableCells).toBe(9);
    expect(empty.signature).toMatch(/^g1-[0-9a-f]{8}$/);
  });

  it("decodes the encoded grid and rejects garbage", () => {
    const grid = tinyGrid();
    expect(inspectEncodedGrid(encodeGrid(grid))).toEqual(inspectGrid(grid));
    expect(inspectEncodedGrid("not-a-grid")).toBeNull();
    expect(inspectEncodedGrid("")).toBeNull();
  });

  it("changes the signature when clues change", () => {
    const base = tinyGrid();
    const changed: Grid = {
      ...base,
      cells: base.cells.map((cell, i) =>
        i === 1 ? { ...cell, across: 9 } : cell,
      ),
    };
    expect(inspectGrid(base).signature).not.toBe(inspectGrid(changed).signature);
  });
});
