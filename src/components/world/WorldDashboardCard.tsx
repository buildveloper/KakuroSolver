"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { WorldPoster } from "./WorldPoster";
import { ACHIEVEMENTS } from "@/lib/gamification/catalog";
import { activeDailyStreak, utcDayKeyFromMs } from "@/lib/gamification/dates";
import type { WorldSnapshot } from "@/lib/gamification/types";

export function WorldDashboardCard({ snapshot }: { snapshot: WorldSnapshot }) {
  const t = useTranslations("world");
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    setTodayKey(utcDayKeyFromMs(Date.now()));
  }, []);

  const streak = todayKey
    ? activeDailyStreak(
        snapshot.dailyStreakCurrent,
        snapshot.lastDailyDateKey,
        todayKey,
      )
    : snapshot.dailyStreakCurrent;
  const nextBuilding = snapshot.buildings.find((building) => !building.powered);
  const unlockedBadges = snapshot.achievements.filter((item) => item.unlocked);
  const unlockedCodes = new Set(unlockedBadges.map((item) => item.code));
  const progressPct = Math.round(snapshot.levelProgress * 100);

  return (
    <Card className="overflow-hidden">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <header>
            <p className="text-xs font-medium uppercase tracking-wide text-accent">
              {t("yourIsland")}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">
              {t("dashboard.title")}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">{t("dashboard.subtitle")}</p>
          </header>

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-ink-faint">{t("points")}</dt>
              <dd className="mt-1 text-2xl font-semibold tnum text-ink">
                {snapshot.totalPoints}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-faint">{t("levelShort", { level: snapshot.level })}</dt>
              <dd className="mt-1 text-2xl font-semibold tnum text-ink">
                {snapshot.level}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-faint">{t("buildingsPowered")}</dt>
              <dd className="mt-1 text-2xl font-semibold tnum text-ink">
                {snapshot.poweredCount}
                <span className="text-base font-medium text-ink-faint">
                  /{snapshot.totalBuildings}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-faint">{t("dailyStreak")}</dt>
              <dd className="mt-1 text-2xl font-semibold tnum text-ink">{streak}</dd>
            </div>
          </dl>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-ink">
                {t("level", { level: snapshot.level })}
              </span>
              <span className="tnum text-xs text-ink-faint">
                {snapshot.maxLevel
                  ? t("maxLevel")
                  : t("nextLevel", {
                      points: Math.max(
                        0,
                        snapshot.pointsForNextLevel - snapshot.pointsIntoLevel,
                      ),
                      level: snapshot.level + 1,
                    })}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label={t("level", { level: snapshot.level })}
              className="mt-2 h-2 overflow-hidden rounded-pill bg-line/70"
            >
              <div
                className="h-full rounded-pill bg-accent"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-ink-muted">
                {nextBuilding
                  ? t("dashboard.nextBuilding", {
                      building: t(`buildingList.${nextBuilding.id}` as never),
                    })
                  : t("dashboard.allPowered")}
              </p>
              <ul className="mt-2 flex items-center gap-1.5" aria-label={t("badgesProgress", {
                unlocked: unlockedBadges.length,
                total: snapshot.achievements.length,
              })}>
                {ACHIEVEMENTS.map((achievement) => {
                  const unlocked = unlockedCodes.has(achievement.code);
                  return (
                    <li
                      key={achievement.code}
                      title={t(`badgeList.${achievement.code}.name` as never)}
                      className="h-2.5 w-2.5 rounded-pill border"
                      style={{
                        backgroundColor: unlocked ? achievement.color : "transparent",
                        borderColor: unlocked ? achievement.color : "#c9c2b4",
                      }}
                    />
                  );
                })}
                <li className="ms-1 text-xs tnum text-ink-faint">
                  {t("dashboard.badges", {
                    unlocked: unlockedBadges.length,
                    total: snapshot.achievements.length,
                  })}
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href="/world" size="sm">
                {t("dashboard.viewWorld")}
              </Button>
              <Button href="/daily-kakuro" size="sm" variant="secondary">
                {t("dailyChallenge")}
              </Button>
            </div>
          </div>
        </div>

        <div className="relative min-h-[220px] border-t border-line bg-[#f0ede4] lg:border-s lg:border-t-0">
          <div className="absolute inset-0">
            <WorldPoster
              snapshot={snapshot}
              ariaLabel={t("canvasLabel", {
                powered: snapshot.poweredCount,
                total: snapshot.totalBuildings,
              })}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
