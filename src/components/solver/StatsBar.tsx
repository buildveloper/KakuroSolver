"use client";

import { useTranslations } from "next-intl";
import type { Difficulty, StepKind } from "@/lib/kakuro/types";

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function StatsBar({
  elapsed,
  steps,
  difficulty,
  techniqueCounts,
}: {
  elapsed: number;
  steps: number;
  difficulty?: Difficulty;
  techniqueCounts?: Partial<Record<StepKind, number>>;
}) {
  const t = useTranslations("solver");
  const common = useTranslations("common");

  const techniques = Object.entries(techniqueCounts ?? {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        <Metric label={t("elapsed")} value={formatTime(elapsed)} />
        <Metric label={t("steps")} value={String(steps)} />
        <Metric
          label={t("difficulty")}
          value={difficulty ? common(difficulty) : "—"}
        />
      </div>

      {techniques.length > 0 && (
        <div className="border-t border-line pt-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
            {t("technique")}
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {techniques.map(([kind, count]) => (
              <li key={kind} className="flex justify-between text-xs">
                <span className="text-ink-muted">{humanize(kind)}</span>
                <span className="tnum text-ink">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function humanize(kind: string): string {
  return kind.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-0.5 text-base font-medium tnum text-ink">{value}</p>
    </div>
  );
}
