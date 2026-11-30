"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { api } from "../../../convex/_generated/api";
import { Card, EmptyState, Skeleton } from "@/components/ui/Card";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

type Period = "day" | "week" | "month" | "all";

const PERIODS: Period[] = ["day", "week", "month", "all"];

export function LeaderboardTabs() {
  const t = useTranslations("leaderboards");
  const [period, setPeriod] = useState<Period>("day");

  if (!hasConvex()) {
    return <EmptyState title={t("empty")} description={t("premiumNote")} />;
  }

  return <ConnectedBoard period={period} onPeriod={setPeriod} />;
}

function ConnectedBoard({
  period,
  onPeriod,
}: {
  period: Period;
  onPeriod: (value: Period) => void;
}) {
  const t = useTranslations("leaderboards");
  const board = useQuery(api.stats.leaderboard, { period, limit: 25 });

  const labels: Record<Period, string> = {
    day: t("tabDaily"),
    week: t("tabWeekly"),
    month: t("tabMonthly"),
    all: t("tabAllTime"),
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={t("title")} className="flex flex-wrap gap-1">
        {PERIODS.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={period === option}
            onClick={() => onPeriod(option)}
            className={[
              "rounded-control px-3 py-1.5 text-sm transition-colors",
              period === option
                ? "bg-accent text-surface"
                : "border border-line bg-surface text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            {labels[option]}
          </button>
        ))}
      </div>

      {board === undefined ? (
        <Skeleton className="h-64 w-full" />
      ) : board.rows.length === 0 ? (
        <EmptyState title={t("empty")} description={t("premiumNote")} />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-surface">
                <th className="px-4 py-2 text-start font-medium text-ink">{t("rank")}</th>
                <th className="px-4 py-2 text-start font-medium text-ink">{t("solver")}</th>
                <th className="px-4 py-2 text-end font-medium text-ink">{t("solved")}</th>
                <th className="px-4 py-2 text-end font-medium text-ink">{t("time")}</th>
              </tr>
            </thead>
            <tbody>
              {board.rows.map((row) => (
                <tr key={row.ownerKey} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-2 tnum text-ink-muted">{row.rank}</td>
                  <td className="px-4 py-2 text-ink">{row.displayName}</td>
                  <td className="px-4 py-2 text-end tnum text-ink">{row.solved}</td>
                  <td className="px-4 py-2 text-end tnum text-ink-muted">
                    {row.bestSeconds}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
