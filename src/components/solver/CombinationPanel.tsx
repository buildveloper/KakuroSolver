"use client";

import { useTranslations } from "next-intl";
import type { CombinationInfo } from "@/lib/kakuro/combinations";
import { digitsInEveryCombination, digitsInNoCombination } from "@/lib/kakuro/combinations";
import { Card } from "@/components/ui/Card";

interface RunInfo {
  length: number;
  sum: number;
  info: CombinationInfo | undefined;
}

export function CombinationPanel({
  across,
  down,
  isPremium,
}: {
  across: RunInfo | null;
  down: RunInfo | null;
  isPremium: boolean;
}) {
  const t = useTranslations("combinations");
  const solver = useTranslations("solver");

  if (!across && !down) {
    return (
      <Card className="p-4">
        <p className="text-sm text-ink-muted">{solver("noRunSelected")}</p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <h3 className="font-display text-base font-semibold text-ink">
        {solver("combinationsTitle")}
      </h3>
      <div className="mt-3 flex flex-col gap-4">
        {across && <RunRow label={solver("across")} run={across} isPremium={isPremium} />}
        {down && <RunRow label={solver("down")} run={down} isPremium={isPremium} />}
      </div>
      <p className="mt-4 text-xs text-ink-faint">
        {t("rangeHint", {
          length: across?.length ?? down?.length ?? 0,
          min: across?.info?.min ?? down?.info?.min ?? 0,
          max: across?.info?.max ?? down?.info?.max ?? 0,
        })}
      </p>
    </Card>
  );
}

function RunRow({
  label,
  run,
  isPremium,
}: {
  label: string;
  run: RunInfo;
  isPremium: boolean;
}) {
  const t = useTranslations("combinations");
  const solver = useTranslations("solver");
  const limit = isPremium ? 9 : 4;

  if (!run.info) {
    return (
      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-ink">{label}</span>
          <span className="text-sm tnum text-ink-muted">
            {run.length} cells · {run.sum}
          </span>
        </div>
        <p className="mt-1 text-sm text-danger">{solver("impossible")}</p>
      </div>
    );
  }

  const every = digitsInEveryCombination(run.length, run.sum);
  const never = digitsInNoCombination(run.length, run.sum);
  const unique = run.info.count === 1;
  const locked = run.length > limit;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-sm tnum text-ink-muted">
          {run.length} cells · {run.sum}
        </span>
      </div>

      {locked ? (
        <p className="mt-1 text-sm text-ink-muted">
          {solver("expertGridLocked")}
        </p>
      ) : unique ? (
        <p className="mt-1 text-sm text-accent">
          {solver("onlyCombination")}: {(run.info.masks[0] ? digitsOfMask(run.info.masks[0]) : []).join(", ")}
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink-muted">
          {solver("combinationsCount", { count: run.info.count })}
        </p>
      )}

      {!locked && (
        <dl className="mt-2 grid grid-cols-1 gap-1 text-xs">
          {every.length > 0 && (
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">{t("alwaysIncluded")}</dt>
              <dd className="tnum text-ink">{every.join(", ")}</dd>
            </div>
          )}
          {never.length > 0 && (
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">{t("neverIncluded")}</dt>
              <dd className="tnum text-ink">{never.join(", ")}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}

function digitsOfMask(mask: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << (d - 1))) out.push(d);
  return out;
}
