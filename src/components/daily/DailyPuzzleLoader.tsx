"use client";

import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { api } from "../../../convex/_generated/api";
import { Solver } from "@/components/solver/Solver";
import { Card, EmptyState, Skeleton } from "@/components/ui/Card";
import { hasConvex } from "@/components/providers/ConvexClientProvider";
import { useRealmFeedback } from "@/components/world/RealmFeedbackProvider";
import { defaultGrid } from "@/lib/kakuro/defaultGrid";
import { activeDailyStreak, utcDayKeyFromMs } from "@/lib/gamification/dates";
import type { Difficulty, Grid } from "@/lib/kakuro/types";

export function DailyPuzzleLoader() {
  const enabled = hasConvex();
  return enabled ? <DailyPuzzleConnected /> : <DailyPuzzleLocal />;
}

function DailyPuzzleConnected() {
  const t = useTranslations("daily");
  const puzzle = useQuery(api.daily.today, {});
  const world = useQuery(api.gamification.myWorld, {});
  const { showConquest } = useRealmFeedback();
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    setTodayKey(utcDayKeyFromMs(Date.now()));
  }, []);

  if (puzzle === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (puzzle === null) {
    return (
      <EmptyState
        title={t("today")}
        description="Today's puzzle is being generated. Try the solver in the meantime."
      />
    );
  }

  const grid = puzzle.grid as Grid;
  const streakValue =
    world && todayKey
      ? String(
          activeDailyStreak(
            world.dailyStreakCurrent,
            world.lastDailyDateKey,
            todayKey,
          ),
        )
      : "—";

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-wrap items-center gap-6 p-4">
        <Metric label={t("today")} value={puzzle.dateKey} />
        <Metric label={t("streak")} value={streakValue} />
        <Metric label={t("solvedCount")} value="—" />
      </Card>
      <Solver
        initialGrid={grid}
        mode="daily"
        dateKey={puzzle.dateKey}
        difficulty={puzzle.difficulty as Difficulty}
        onSolveRecorded={(result) => {
          if (result) showConquest(result);
        }}
      />
      <DailyLeaderboard dateKey={puzzle.dateKey} />
    </div>
  );
}

function DailyLeaderboard({ dateKey }: { dateKey: string }) {
  const t = useTranslations("daily");
  const rows = useQuery(api.stats.dailyLeaderboard, { dateKey, limit: 10 });

  return (
    <Card className="p-5">
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">
        {t("leaderboard")}
      </h2>
      {rows === undefined ? (
        <Skeleton className="h-24 w-full" />
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-muted">{t("noResult")}</p>
      ) : (
        <ol className="divide-y divide-line">
          {rows.map((row) => (
            <li key={`${row.rank}-${row.displayName}`} className="flex items-center justify-between gap-4 py-2">
              <span className="flex items-baseline gap-3">
                <span className="w-5 text-sm tnum text-ink-faint">{row.rank}</span>
                <span className="text-sm text-ink">{row.displayName}</span>
              </span>
              <span className="text-sm tnum text-ink-muted">
                {Math.floor(row.seconds / 60)}:{String(row.seconds % 60).padStart(2, "0")}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

/**
 * Without a Convex deployment there is no shared daily puzzle. Serve the same
 * verified demo grid the homepage uses, so the page still offers a real puzzle
 * to check rather than an empty grid with no clues.
 */
function DailyPuzzleLocal() {
  const t = useTranslations("daily");

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-4">
        <p className="text-sm text-ink-muted">
          {t("subtitle")} Connect a Convex deployment to share the same puzzle with
          everyone.
        </p>
      </Card>
      <Solver initialGrid={defaultGrid} mode="daily" />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="text-base font-medium tnum text-ink">{value}</p>
    </div>
  );
}
