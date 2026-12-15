/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api, internal } from "./_generated/api";
import type { Grid } from "../src/lib/kakuro/types";
import { encodeGrid } from "../src/lib/kakuro/encode";

const modules = import.meta.glob(["./**/*.ts", "!./**/*.test.ts"]);

const baseGrid: Grid = {
  width: 4,
  height: 4,
  cells: [
    { kind: "black", across: null, down: null },
    { kind: "black", across: null, down: 6 },
    { kind: "black", across: null, down: 6 },
    { kind: "black", across: null, down: 6 },
    { kind: "black", across: 6, down: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
    { kind: "black", across: 6, down: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
    { kind: "black", across: 6, down: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
    { kind: "white", value: null },
  ],
};

const solutionValues = [1, 2, 3, 2, 3, 1, 3, 1, 2];

const solutionGrid: Grid = {
  ...baseGrid,
  cells: baseGrid.cells.map((cell, index) => {
    if (cell.kind !== "white") return cell;
    const whiteIndex = baseGrid.cells
      .slice(0, index)
      .filter((item) => item.kind === "white").length;
    return { ...cell, value: solutionValues[whiteIndex] };
  }),
};

const encodedGrid = encodeGrid(baseGrid);

function cloneGridWithClue(across: number): Grid {
  return {
    ...baseGrid,
    cells: baseGrid.cells.map((cell, index) =>
      index === 1 ? { ...cell, down: across } : cell,
    ),
  };
}

async function createUser(t: ReturnType<typeof convexTest>, email: string) {
  const userId = await t.run(async (ctx) =>
    ctx.db.insert("users", { email }),
  );
  const as = t.withIdentity({ subject: `${userId}|session` });
  await as.mutation(api.users.bootstrap, {});
  return { userId, as };
}

async function insertDaily(
  t: ReturnType<typeof convexTest>,
  dateKey: string,
) {
  await t.run(async (ctx) => {
    await ctx.db.insert("dailyPuzzles", {
      dateKey,
      grid: baseGrid,
      solution: solutionGrid,
      difficulty: "easy",
      createdAt: Date.now(),
    });
  });
}

function solveArgs(mode: "custom" | "daily", dateKey?: string) {
  return {
    mode,
    difficulty: "medium" as const,
    width: 4,
    height: 4,
    seconds: 100,
    steps: mode === "daily" ? 0 : 1,
    hintsUsed: 0,
    aiUsed: 0,
    grid: encodedGrid,
    values: solutionValues,
    ...(dateKey ? { dateKey } : {}),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-15T12:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("gamification rewards", () => {
  it("rejects signed-out solves and writes no world data", async () => {
    const t = convexTest(schema, modules);
    await expect(
      t.mutation(api.stats.recordSolve, solveArgs("custom")),
    ).rejects.toThrow("NOT_SIGNED_IN");

    const profiles = await t.run(async (ctx) =>
      ctx.db.query("worldProfiles").collect(),
    );
    expect(profiles).toHaveLength(0);
  });

  it("awards custom points once per puzzle signature, ignoring entered digits", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "custom@example.com");

    const first = await user.as.mutation(api.stats.recordSolve, solveArgs("custom"));
    expect(first.recorded).toBe(true);
    if (!first.recorded || !first.world || !first.world.awarded) {
      throw new Error("expected an awarded custom solve");
    }
    expect(first.world.pointsEarned).toBeGreaterThan(0);
    expect(first.world.snapshot.totalPoints).toBe(first.world.pointsEarned);
    expect(first.world.snapshot.poweredCount).toBe(2);
    expect(first.world.newBuildingIds).toEqual(["streetlights", "harbor-pier"]);
    expect(first.world.newAchievementCodes).toEqual([]);

    const changedValues = await user.as.mutation(api.stats.recordSolve, {
      ...solveArgs("custom"),
      values: [3, 2, 1, 1, 3, 2, 2, 1, 3],
      seconds: 20,
    });
    expect(changedValues.recorded).toBe(true);
    if (!changedValues.recorded || !changedValues.world) {
      throw new Error("expected recorded duplicate");
    }
    expect(changedValues.world.awarded).toBe(false);
    if (!changedValues.world.awarded) {
      expect(changedValues.world.reason).toBe("already-claimed");
    }
    expect(changedValues.world.snapshot?.totalPoints).toBe(first.world.pointsEarned);

    const differentPuzzle = await user.as.mutation(api.stats.recordSolve, {
      ...solveArgs("custom"),
      grid: encodeGrid(cloneGridWithClue(9)),
    });
    expect(differentPuzzle.recorded).toBe(true);
    if (!differentPuzzle.recorded || !differentPuzzle.world?.awarded) {
      throw new Error("expected a new puzzle to award points");
    }
    expect(differentPuzzle.world.snapshot.totalPoints).toBeGreaterThan(
      first.world.pointsEarned,
    );

    const world = await user.as.query(api.gamification.myWorld, {});
    expect(world?.totalPoints).toBe(differentPuzzle.world.snapshot.totalPoints);
  });

  it("does not let a malformed grid break legacy solve recording", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "malformed@example.com");

    const result = await user.as.mutation(api.stats.recordSolve, {
      ...solveArgs("custom"),
      grid: "not-a-real-grid",
    });
    expect(result.recorded).toBe(true);
    if (!result.recorded || !result.world) throw new Error("expected recorded result");
    expect(result.world.awarded).toBe(false);
    if (!result.world.awarded) expect(result.world.reason).toBe("unreadable-grid");

    const world = await user.as.query(api.gamification.myWorld, {});
    expect(world?.totalPoints).toBe(0);

    const solves = await t.run(async (ctx) => ctx.db.query("solves").collect());
    expect(solves).toHaveLength(1);
  });

  it("awards verified daily bonus and consecutive streak, dedupes same date, and resets after a gap", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "daily@example.com");

    await insertDaily(t, "2026-12-15");
    const dayOne = await user.as.mutation(api.stats.recordSolve, solveArgs("daily", "2026-12-15"));
    if (!dayOne.recorded || !dayOne.world?.awarded) throw new Error("day one should award");
    expect(dayOne.world.breakdown.daily).toBeGreaterThan(0);
    expect(dayOne.world.snapshot.dailyStreakCurrent).toBe(1);
    expect(dayOne.world.newAchievementCodes).toContain("first-daily");

    const duplicate = await user.as.mutation(api.stats.recordSolve, solveArgs("daily", "2026-12-15"));
    if (!duplicate.recorded || !duplicate.world) throw new Error("duplicate must still record legacy stats");
    expect(duplicate.world.awarded).toBe(false);
    expect(duplicate.world.snapshot?.totalPoints).toBe(dayOne.world.snapshot.totalPoints);

    vi.setSystemTime(new Date("2026-12-16T12:00:00.000Z"));
    await insertDaily(t, "2026-12-16");
    const dayTwo = await user.as.mutation(api.stats.recordSolve, solveArgs("daily", "2026-12-16"));
    if (!dayTwo.recorded || !dayTwo.world?.awarded) throw new Error("day two should award");
    expect(dayTwo.world.snapshot.dailyStreakCurrent).toBe(2);
    expect(dayTwo.world.breakdown.streak).toBe(20);

    vi.setSystemTime(new Date("2026-12-18T12:00:00.000Z"));
    await insertDaily(t, "2026-12-18");
    const afterGap = await user.as.mutation(api.stats.recordSolve, solveArgs("daily", "2026-12-18"));
    if (!afterGap.recorded || !afterGap.world?.awarded) throw new Error("after gap should award");
    expect(afterGap.world.snapshot.dailyStreakCurrent).toBe(1);
    expect(afterGap.world.snapshot.dailyStreakBest).toBe(2);
  });

  it("unlocks the seven-day daily badge once", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "week@example.com");

    let unlockedOnDay = -1;
    for (let day = 15; day <= 21; day += 1) {
      const dateKey = `2026-12-${String(day).padStart(2, "0")}`;
      vi.setSystemTime(new Date(`${dateKey}T12:00:00.000Z`));
      await insertDaily(t, dateKey);
      const result = await user.as.mutation(api.stats.recordSolve, solveArgs("daily", dateKey));
      if (!result.recorded || !result.world?.awarded) throw new Error("expected award");
      if (result.world.newAchievementCodes.includes("daily-7")) unlockedOnDay = day;
    }

    expect(unlockedOnDay).toBe(21);
    const badges = await t.run(async (ctx) =>
      ctx.db
        .query("achievements")
        .withIndex("by_owner", (q) => q.eq("ownerKey", user.userId))
        .collect(),
    );
    expect(badges.filter((badge) => badge.code === "daily-7")).toHaveLength(1);
    expect(badges.filter((badge) => badge.code === "first-daily")).toHaveLength(1);
  });

  it("uses submitPractice as the only practice award path and rejects duplicates/give-ups", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "practice@example.com");

    const puzzleId = await t.run(async (ctx) =>
      ctx.db.insert("practicePuzzles", {
        difficulty: "easy",
        grid: baseGrid,
        solution: solutionGrid,
        rating: 900,
        seed: "test-a",
        createdAt: Date.now(),
      }),
    );
    const secondPuzzleId = await t.run(async (ctx) =>
      ctx.db.insert("practicePuzzles", {
        difficulty: "easy",
        grid: baseGrid,
        solution: solutionGrid,
        rating: 900,
        seed: "test-b",
        createdAt: Date.now(),
      }),
    );

    const solved = await user.as.mutation(api.practice.submitPractice, {
      puzzleId,
      seconds: 90,
      values: solutionValues,
    });
    if (!solved.ok || !("world" in solved) || !solved.world?.awarded) {
      throw new Error("expected practice win to award");
    }
    expect(solved.world.source).toBe("practice");
    expect(solved.world.breakdown.daily).toBe(0);
    const pointsAfterWin = solved.world.snapshot.totalPoints;

    const duplicate = await user.as.mutation(api.practice.submitPractice, {
      puzzleId,
      seconds: 30,
      values: solutionValues,
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.reason).toBe("duplicate");

    const gaveUp = await user.as.mutation(api.practice.submitPractice, {
      puzzleId: secondPuzzleId,
      seconds: 30,
      gaveUp: true,
    });
    expect(gaveUp.ok).toBe(true);
    if (gaveUp.ok) expect("world" in gaveUp && gaveUp.world).toBeFalsy();

    const wrong = await t.run(async (ctx) =>
      ctx.db.insert("practicePuzzles", {
        difficulty: "easy",
        grid: baseGrid,
        solution: solutionGrid,
        rating: 900,
        seed: "test-c",
        createdAt: Date.now(),
      }),
    );
    const wrongSolve = await user.as.mutation(api.practice.submitPractice, {
      puzzleId: wrong,
      seconds: 30,
      values: [1, 2, 3, 2, 3, 1, 3, 1, 9],
    });
    expect(wrongSolve.ok).toBe(true);
    if (wrongSolve.ok) expect("world" in wrongSolve && wrongSolve.world).toBeFalsy();

    const world = await user.as.query(api.gamification.myWorld, {});
    expect(world?.totalPoints).toBe(pointsAfterWin);

    const viaRecordSolve = await user.as.mutation(api.stats.recordSolve, {
      ...solveArgs("custom"),
      mode: "practice",
    });
    expect(viaRecordSolve.recorded).toBe(true);
    if (viaRecordSolve.recorded) {
      expect("world" in viaRecordSolve && viaRecordSolve.world).toBeFalsy();
    }
  });

  it("keeps owners isolated and returns null for signed-out world queries", async () => {
    const t = convexTest(schema, modules);
    const alice = await createUser(t, "alice@example.com");
    const bob = await createUser(t, "bob@example.com");

    const signedOut = await t.query(api.gamification.myWorld, {});
    expect(signedOut).toBeNull();

    const award = await alice.as.mutation(api.stats.recordSolve, solveArgs("custom"));
    if (!award.recorded || !award.world?.awarded) throw new Error("expected award");

    const bobWorld = await bob.as.query(api.gamification.myWorld, {});
    expect(bobWorld?.totalPoints).toBe(0);
    expect(bobWorld?.poweredCount).toBe(0);
    expect(bobWorld?.achievements.some((item) => item.unlocked)).toBe(false);

    const aliceWorld = await alice.as.query(api.gamification.myWorld, {});
    expect(aliceWorld?.totalPoints).toBe(award.world.snapshot.totalPoints);
    expect(aliceWorld?.poweredCount).toBe(2);
  });

  it("backfills historical solves idempotently and activates the profile on first new solve", async () => {
    const t = convexTest(schema, modules);
    const user = await createUser(t, "legacy@example.com");

    await t.run(async (ctx) => {
      await ctx.db.insert("solves", {
        ownerKey: user.userId,
        mode: "daily",
        dateKey: "2026-12-14",
        difficulty: "hard",
        width: 9,
        height: 9,
        seconds: 300,
        steps: 5,
        hintsUsed: 0,
        aiUsed: 0,
        verified: true,
        solvedAt: Date.UTC(2026, 11, 14, 12),
      });
      await ctx.db.insert("solves", {
        ownerKey: user.userId,
        mode: "custom",
        difficulty: "medium",
        width: 7,
        height: 7,
        seconds: 120,
        steps: 4,
        hintsUsed: 0,
        aiUsed: 0,
        verified: true,
        solvedAt: Date.UTC(2026, 11, 15, 11),
      });
    });

    const dryRun = await t.mutation(internal.gamificationBackfill.backfillOwner, {
      ownerKey: user.userId,
      apply: false,
    });
    expect(dryRun.skipped).toBe(false);
    expect(dryRun.awardedSolves).toBe(2);
    expect(dryRun.points).toBeGreaterThan(0);

    const applied = await t.mutation(internal.gamificationBackfill.backfillOwner, {
      ownerKey: user.userId,
      apply: true,
    });
    expect(applied.points).toBe(dryRun.points);
    expect(applied.dailyStreakBest).toBe(1);

    const again = await t.mutation(internal.gamificationBackfill.backfillOwner, {
      ownerKey: user.userId,
      apply: true,
    });
    expect(again.skipped).toBe(true);

    const world = await user.as.query(api.gamification.myWorld, {});
    expect(world?.totalPoints).toBe(dryRun.points);

    const next = await user.as.mutation(api.stats.recordSolve, solveArgs("custom"));
    if (!next.recorded || !next.world?.awarded) throw new Error("expected award");
    expect(next.world.snapshot.totalPoints).toBe(dryRun.points + next.world.pointsEarned);
  });
});
