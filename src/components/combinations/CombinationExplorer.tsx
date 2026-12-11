"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  combinationsForLength,
  combinationInfo,
  minSum,
  maxSum,
  maskToDigits,
  digitsInEveryCombination,
  digitsInNoCombination,
} from "@/lib/kakuro/combinations";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SupportCard } from "@/components/support/SupportCard";
import { SupportInline } from "@/components/support/SupportInline";
import { useSupport } from "@/components/support/SupportProvider";

const LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9];

export function CombinationExplorer() {
  const t = useTranslations("combinations");
  const solver = useTranslations("solver");
  const { requestSupport } = useSupport();
  const [length, setLength] = useState(3);
  const [sum, setSum] = useState<number | null>(7);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [length]);

  const rows = useMemo(() => combinationsForLength(length), [length]);
  const info = sum != null ? combinationInfo(length, sum) : undefined;
  const every = info ? digitsInEveryCombination(length, sum!) : [];
  const never = info ? digitsInNoCombination(length, sum!) : [];

  async function handleCopy() {
    const text = rows
      .map(
        (row) =>
          `${row.sum}: ${row.masks.map((mask) => maskToDigits(mask).join(" ")).join(" | ")}`,
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      requestSupport();
    } catch {
      setCopied(false);
    }
  }

  function changeLength(next: number) {
    setLength(next);
    setSum(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-ink">{t("runLength")}</p>
          <div className="flex flex-wrap gap-1" role="group" aria-label={t("runLength")}>
            {LENGTHS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => changeLength(value)}
                aria-pressed={length === value}
                className={[
                  "h-9 w-9 rounded-control border text-sm font-medium tnum transition-colors",
                  length === value
                    ? "border-accent bg-accent text-surface"
                    : "border-line bg-surface text-ink hover:border-line-strong",
                ].join(" ")}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="text-sm text-ink-muted">
          {t("rangeHint", { length, min: minSum(length), max: maxSum(length) })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink">{t("sum")}</p>
        <div className="flex flex-wrap gap-1">
          {rows.map((row) => {
            const unique = row.count === 1;
            const active = sum === row.sum;
            return (
              <button
                key={row.sum}
                type="button"
                onClick={() => setSum(active ? null : row.sum)}
                aria-pressed={active}
                className={[
                  "relative h-9 min-w-9 rounded-control border px-2 text-sm tnum transition-colors",
                  active
                    ? "border-accent bg-accent text-surface"
                    : unique
                      ? "border-accent/50 bg-accent-soft text-ink"
                      : "border-line bg-surface text-ink hover:border-line-strong",
                ].join(" ")}
                title={`${row.sum} — ${row.count} ${row.count === 1 ? "combination" : "combinations"}`}
              >
                {row.sum}
                {unique && !active && (
                  <span className="absolute end-0.5 top-0.5 h-1 w-1 rounded-pill bg-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {sum != null && (
        <Card className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-ink">
              {length} cells · {sum}
            </h2>
            <span className="text-sm tnum text-ink-muted">
              {info ? `${info.count} ${t("count").toLowerCase()}` : "0"}
            </span>
          </div>

          {!info ? (
            <p className="mt-3 text-sm text-danger">{t("none")}</p>
          ) : (
            <>
              {info.count === 1 && (
                <p className="mt-2 text-sm text-accent">{t("uniqueNote")}</p>
              )}

              <ul className="mt-4 flex flex-wrap gap-2">
                {info.masks.map((mask) => (
                  <li
                    key={mask}
                    className="rounded-control border border-line bg-raised px-3 py-2 text-sm tnum text-ink"
                  >
                    {maskToDigits(mask).join(" · ")}
                  </li>
                ))}
              </ul>

              <dl className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                {every.length > 0 && (
                  <div className="flex justify-between gap-2 border-t border-line pt-2">
                    <dt className="text-ink-faint">{t("alwaysIncluded")}</dt>
                    <dd className="tnum text-ink">{every.join(", ")}</dd>
                  </div>
                )}
                {never.length > 0 && (
                  <div className="flex justify-between gap-2 border-t border-line pt-2">
                    <dt className="text-ink-faint">{t("neverIncluded")}</dt>
                    <dd className="tnum text-ink">{never.join(", ")}</dd>
                  </div>
                )}
              </dl>
            </>
          )}
        </Card>
      )}

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">
          {t("tableTitle")} — {length} cells
        </h2>
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-surface">
                <th className="px-4 py-2 text-start font-medium text-ink">{t("sum")}</th>
                <th className="px-4 py-2 text-start font-medium text-ink">{t("digitSet")}</th>
                <th className="px-4 py-2 text-end font-medium text-ink">{t("count")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.sum}
                  className="border-b border-line/60 last:border-0 hover:bg-surface/60"
                >
                  <td className="px-4 py-2 tnum font-medium text-ink">{row.sum}</td>
                  <td className="px-4 py-2 tnum text-ink-muted">
                    {row.masks.slice(0, 6).map((mask) => maskToDigits(mask).join("")).join(" · ")}
                    {row.masks.length > 6 && ` +${row.masks.length - 6}`}
                  </td>
                  <td className="px-4 py-2 text-end tnum text-ink-muted">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? solver("copied") : solver("copySolution")}
          </Button>
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? solver("copied") : ""}
          </p>
        </div>
        <div className="h-10 sm:h-6">{copied && <SupportInline />}</div>
      </div>

      <SupportCard />
    </div>
  );
}
