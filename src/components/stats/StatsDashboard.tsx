"use client";

import { useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { api } from "../../../convex/_generated/api";
import { Card, EmptyState, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function StatsDashboard() {
  const t = useTranslations("stats");

  if (!hasConvex()) {
    return (
      <EmptyState
        title={t("noSolves")}
        description="Statistics need a Convex deployment. The solver works without one and tracks nothing."
      />
    );
  }

  return <ConnectedStats />;
}

function ConnectedStats() {
  const t = useTranslations("stats");
  const stats = useQuery(api.stats.myStats, {});

  if (stats === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (stats === null) {
    return (
      <EmptyState
        title="Sign in to see your stats"
        description="Your solve history, personal bests and streaks are tied to your account."
        action={
          <Button href="/login">Sign in</Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
          {t("title")}
        </h1>
        <p className="mt-2 text-ink-muted">{t("subtitle")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("totalSolved")} value={String(stats.solved)} />
        <Stat label={t("avgTime")} value={stats.avgSeconds ? formatTime(stats.avgSeconds) : "—"} />
        <Stat label={t("bestTime")} value={stats.bestSeconds ? formatTime(stats.bestSeconds) : "—"} />
        <Stat label={t("currentStreak")} value={String(stats.streakCurrent)} />
      </div>

      <Card className="p-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          {t("byDifficulty")}
        </h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(["easy", "medium", "hard", "expert"] as const).map((level) => (
            <div key={level}>
              <dt className="text-xs uppercase tracking-wide text-ink-faint">{level}</dt>
              <dd className="mt-1 text-xl font-semibold tnum text-ink">
                {stats.byDifficulty[level]}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">{t("recent")}</h2>
        {stats.recent.length === 0 ? (
          <p className="text-sm text-ink-muted">{t("noSolvesBody")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {stats.recent.map((solve) => (
              <li key={solve.id} className="flex items-center justify-between gap-4 py-2">
                <span className="text-sm text-ink">
                  {solve.width}×{solve.height} · {solve.difficulty}
                </span>
                <span className="text-sm tnum text-ink-muted">
                  {formatTime(solve.seconds)} · {solve.steps} steps
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {stats.saves.length > 0 && (
        <Card className="p-5">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">
            {t("savedPuzzles")}
          </h2>
          <ul className="divide-y divide-line">
            {stats.saves.map((save) => (
              <li key={save.id} className="flex items-center justify-between gap-4 py-2">
                <span className="text-sm text-ink">
                  {save.title ?? `${save.width}×${save.height}`}
                </span>
                <Button variant="ghost" size="sm" href="/">
                  {t("resume")}
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-1 text-2xl font-semibold tnum text-ink">{value}</p>
    </Card>
  );
}
