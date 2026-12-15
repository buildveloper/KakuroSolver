"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { hasConvex } from "@/components/providers/ConvexClientProvider";
import WorldStage from "./WorldStage";
import { WorldPoster } from "./WorldPoster";
import {
  ACHIEVEMENTS,
  DISTRICTS,
  buildDemoSnapshot,
} from "@/lib/gamification/catalog";
import { activeDailyStreak, utcDayKeyFromMs } from "@/lib/gamification/dates";
import type {
  DistrictId,
  WorldBuildingId,
  WorldSnapshot,
} from "@/lib/gamification/types";

export function WorldPageClient() {
  if (!hasConvex()) {
    return <WorldExplorer snapshot={buildDemoSnapshot()} isDemo />;
  }
  return <ConnectedWorld />;
}

function ConnectedWorld() {
  const snapshot = useQuery(api.gamification.myWorld, {});

  if (snapshot === undefined) return <WorldLoading />;
  if (snapshot === null) {
    return <WorldExplorer snapshot={buildDemoSnapshot()} isDemo />;
  }
  return <WorldExplorer snapshot={snapshot} isDemo={false} />;
}

function WorldLoading() {
  const t = useTranslations("world");
  const demo = useMemo(() => buildDemoSnapshot(), []);

  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      <Card className="overflow-hidden">
        <div className="flex items-center gap-4 border-b border-line px-4 py-4 sm:px-5">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="h-[300px] opacity-70 sm:h-[420px] lg:h-[500px]">
          <WorldPoster snapshot={demo} />
        </div>
      </Card>
      <p className="text-sm text-ink-faint">{t("loading")}</p>
    </div>
  );
}

function WorldExplorer({
  snapshot,
  isDemo,
}: {
  snapshot: WorldSnapshot;
  isDemo: boolean;
}) {
  const t = useTranslations("world");
  const [selectedId, setSelectedId] = useState<WorldBuildingId | null>(null);
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    setTodayKey(utcDayKeyFromMs(Date.now()));
  }, []);

  useEffect(() => {
    setSelectedId(null);
  }, [isDemo]);

  const selected = snapshot.buildings.find((building) => building.id === selectedId) ?? null;
  const nextBuilding = snapshot.buildings.find((building) => !building.powered) ?? null;
  const detailBuilding = selected ?? nextBuilding ?? snapshot.buildings[snapshot.buildings.length - 1] ?? null;
  const unlockedCount = snapshot.achievements.filter((item) => item.unlocked).length;
  const achievementColors = new Map(
    ACHIEVEMENTS.map((achievement) => [achievement.code, achievement.color]),
  );

  const displayedStreak = isDemo
    ? snapshot.dailyStreakCurrent
    : todayKey
      ? activeDailyStreak(
          snapshot.dailyStreakCurrent,
          snapshot.lastDailyDateKey,
          todayKey,
        )
      : snapshot.dailyStreakCurrent;

  const progressPct = Math.round(snapshot.levelProgress * 100);

  return (
    <div className="flex flex-col gap-5">
      {isDemo && (
        <Card className="flex flex-col gap-3 border-accent/25 bg-accent-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-accent">
              {t("showcaseBadge")}
            </p>
            <p className="mt-1 max-w-[62ch] text-sm text-ink-muted">{t("showcaseNote")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href="/signup" size="sm">
              {t("signInCta")}
            </Button>
            <Button href="/" size="sm" variant="secondary">
              {t("startSolving")}
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-4 py-3 sm:px-5">
          <span className="rounded-pill border border-line bg-paper px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
            {isDemo ? t("showcaseBadge") : t("yourIsland")}
          </span>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-muted">
            <div className="flex items-baseline gap-1.5">
              <dt>{t("points")}</dt>
              <dd className="font-semibold tnum text-ink">{snapshot.totalPoints}</dd>
            </div>
            <div>
              <dd className="font-semibold text-ink">
                {t("level", { level: snapshot.level })}
              </dd>
            </div>
            <div>
              <dd className="tnum text-ink">
                {t("buildingsCount", {
                  powered: snapshot.poweredCount,
                  total: snapshot.totalBuildings,
                })}
              </dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt>{t("dailyStreak")}</dt>
              <dd className="font-semibold tnum text-ink">{displayedStreak}</dd>
            </div>
          </dl>
        </div>
        <WorldStage
          snapshot={snapshot}
          mode="full"
          selectedBuildingId={selectedId}
          onSelectBuilding={setSelectedId}
          className="h-[300px] w-full sm:h-[420px] lg:h-[500px]"
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Card className="p-5">
          <h2 className="font-display text-xl font-semibold text-ink">
            {t("buildingsTitle")}
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-sm text-ink-muted">
            {t("buildingsSubtitle")}
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {DISTRICTS.map((district: DistrictId) => {
              const buildings = snapshot.buildings.filter(
                (building) => building.district === district,
              );
              if (buildings.length === 0) return null;
              return (
                <section key={district}>
                  <h3 className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                    {t(`districtList.${district}` as never)}
                  </h3>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {buildings.map((building) => {
                      const active = building.id === selectedId;
                      return (
                        <li key={building.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(building.id)}
                            aria-pressed={active}
                            className={`flex w-full items-center justify-between gap-2 rounded-control border px-3 py-2 text-start text-sm transition-colors ${
                              active
                                ? "border-accent bg-accent-soft text-ink"
                                : "border-line bg-paper/50 text-ink-muted hover:border-line-strong hover:text-ink"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 rounded-pill"
                                style={{
                                  backgroundColor: building.powered
                                    ? achievementColors.get("world-complete") ?? "#6f9a86"
                                    : "#c9c2b4",
                                }}
                              />
                              <span className="truncate">
                                {t(`buildingList.${building.id}` as never)}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs tnum text-ink-faint">
                              {building.threshold}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          {detailBuilding && (
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                {t("district")} · {t(`districtList.${detailBuilding.district}` as never)}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-ink">
                {t(`buildingList.${detailBuilding.id}` as never)}
              </h2>
              <p
                className={`mt-2 inline-flex rounded-pill border px-2.5 py-1 text-xs font-medium ${
                  detailBuilding.powered
                    ? "border-ok/30 bg-ok/10 text-ok"
                    : "border-line bg-paper text-ink-muted"
                }`}
              >
                {detailBuilding.powered ? t("powered") : t("unpowered")}
              </p>
              <p className="mt-3 text-sm text-ink-muted">
                {detailBuilding.powered
                  ? t("buildingsCount", {
                      powered: snapshot.poweredCount,
                      total: snapshot.totalBuildings,
                    })
                  : t("unlockAt", { points: detailBuilding.threshold })}
              </p>
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">
                {t("level", { level: snapshot.level })}
              </h2>
              <span className="text-xs tnum text-ink-faint">
                {snapshot.totalPoints}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label={t("level", { level: snapshot.level })}
              className="mt-3 h-2 overflow-hidden rounded-pill bg-line/70"
            >
              <div
                className="h-full rounded-pill bg-accent"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              {snapshot.maxLevel
                ? t("maxLevel")
                : t("nextLevel", {
                    points: Math.max(
                      0,
                      snapshot.pointsForNextLevel - snapshot.pointsIntoLevel,
                    ),
                    level: snapshot.level + 1,
                  })}
            </p>
            <p className="mt-1 text-sm text-ink-faint">
              {t("bestStreak", { count: snapshot.dailyStreakBest })}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button href="/" size="sm">
                {t("startSolving")}
              </Button>
              <Button href="/daily-kakuro" size="sm" variant="secondary">
                {t("dailyChallenge")}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              {t("badgesTitle")}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-sm text-ink-muted">
              {t("badgesSubtitle")}
            </p>
          </div>
          <span className="rounded-pill border border-line bg-paper px-3 py-1 text-xs tnum text-ink-muted">
            {t("badgesProgress", {
              unlocked: unlockedCount,
              total: snapshot.achievements.length,
            })}
          </span>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {snapshot.achievements.map((achievement) => {
            const color = achievementColors.get(achievement.code) ?? "#c9a24a";
            const unlocked = achievement.unlocked;
            return (
              <li
                key={achievement.code}
                className={`rounded-card border p-3 ${
                  unlocked ? "border-line bg-paper/70" : "border-line/70 bg-paper/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="block h-3 w-3 rotate-45 rounded-[2px]"
                    style={{
                      backgroundColor: unlocked ? color : "transparent",
                      border: `1.5px solid ${unlocked ? color : "#bdb6a8"}`,
                    }}
                  />
                  <span className="text-[0.6875rem] font-medium uppercase tracking-wide text-ink-faint">
                    {unlocked ? t("unlocked") : t("locked")}
                  </span>
                </div>
                <h3
                  className={`mt-2 font-display text-sm font-semibold ${
                    unlocked ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  {t(`badgeList.${achievement.code}.name` as never)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {t(`badgeList.${achievement.code}.description` as never)}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
