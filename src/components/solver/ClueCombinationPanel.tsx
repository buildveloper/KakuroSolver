"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { Grid, Run, RunDirection } from "@/lib/kakuro/types";
import { combinationMasks, maskToDigits } from "@/lib/kakuro/combinations";
import {
  filterMasksByKnownDigits,
  knownDigitsInRun,
  runKey,
  visibleMasks,
  type EliminationMap,
} from "@/lib/kakuro/eliminations";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MarkPalette, type MarkCell } from "@/components/solver/MarkPalette";
import { SupportInline } from "@/components/support/SupportInline";
import { useSupport } from "@/components/support/SupportProvider";
import type { MarkMode } from "@/lib/kakuro/markMode";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const MARK_MODES: MarkMode[] = ["grid", "list"];

export function ClueCombinationPanel({
  grid,
  run,
  runs,
  onSelectDirection,
  eliminations,
  onToggleDigit,
  markCell,
  onToggleMark,
  markMode,
  onMarkModeChange,
  canUndo,
  onUndo,
  onResetRun,
  onResetAll,
  onClose,
}: {
  grid: Grid;
  run: Run;
  runs: Run[];
  onSelectDirection: (direction: RunDirection) => void;
  eliminations: EliminationMap;
  onToggleDigit: (digit: number) => void;
  markCell: MarkCell | null;
  onToggleMark: (digit: number) => void;
  markMode: MarkMode;
  onMarkModeChange: (mode: MarkMode) => void;
  canUndo: boolean;
  onUndo: () => void;
  onResetRun: () => void;
  onResetAll: () => void;
  onClose: () => void;
}) {
  const solver = useTranslations("solver");
  const combinations = useTranslations("combinations");
  const common = useTranslations("common");
  const { requestSupport } = useSupport();
  const [showAll, setShowAll] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShowAll(false);
    setCopied(false);
  }, [runKey(run)]);

  const runMasks = useMemo(
    () => combinationMasks(run.cells.length, run.sum),
    [run.cells.length, run.sum],
  );
  const knownDigits = useMemo(() => knownDigitsInRun(grid, run), [grid, run]);
  const filtered = useMemo(
    () => filterMasksByKnownDigits(runMasks, knownDigits),
    [runMasks, knownDigits],
  );
  const eliminated = eliminations[runKey(run)] ?? [];
  const { masks: shown, hiddenCount } = visibleMasks(filtered, eliminated, showAll);
  const usedDigits = useMemo(
    () => new Set(filtered.flatMap((mask) => maskToDigits(mask))),
    [filtered],
  );
  const hasDuplicate = new Set(knownDigits).size !== knownDigits.length;
  const directionLabel = solver(run.direction);
  const announcement = `${directionLabel} ${run.sum} · ${solver("combinationsCount", {
    count: filtered.length,
  })}`;

  async function handleCopy() {
    const text = shown.map((mask) => maskToDigits(mask).join(" ")).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      requestSupport();
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card className="min-w-0 p-4">
      <div data-testid="clue-panel">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-ink">
            {solver("combinationsTitle")}
          </h3>
          <p className="mt-1 text-sm tnum text-ink-muted">
            {directionLabel} · {run.cells.length} · {run.sum}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={common("close")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line text-lg text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          ×
        </button>
      </div>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label={solver("markModeLabel")}
      >
        {MARK_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            data-testid={`mark-mode-${mode}`}
            aria-pressed={markMode === mode}
            onClick={() => onMarkModeChange(mode)}
            className={[
              "h-10 rounded-control border px-3 text-sm font-medium transition-colors",
              markMode === mode
                ? "border-accent bg-accent-soft text-ink"
                : "border-line bg-surface text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            {solver(mode === "grid" ? "markModeGrid" : "markModeList")}
          </button>
        ))}
      </div>

      {runs.length > 1 && (
        <div
          className="mt-3 flex flex-wrap gap-2"
          role="group"
          aria-label={solver("combinationsTitle")}
        >
          {runs.map((option) => (
            <button
              key={option.direction}
              type="button"
              aria-pressed={option.direction === run.direction}
              onClick={() => onSelectDirection(option.direction)}
              className={[
                "h-10 rounded-control border px-3 text-sm font-medium transition-colors",
                option.direction === run.direction
                  ? "border-accent bg-accent text-surface"
                  : "border-line bg-surface text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {solver(option.direction)}
            </button>
          ))}
        </div>
      )}

      {runMasks.length === 0 ? (
        <p className="mt-3 text-sm text-danger">{solver("impossible")}</p>
      ) : filtered.length === 0 ? (
        <p className="mt-3 text-sm text-danger">
          {hasDuplicate ? solver("duplicateInRun") : solver("noCombinationForDigits")}
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-ink">
            {solver("combinationsCount", { count: filtered.length })}
          </p>

          {knownDigits.length > 0 && (
            <p className="mt-1 text-xs text-ink-faint">
              {combinations("digitSet")}: <span className="tnum">{knownDigits.join(", ")}</span>
            </p>
          )}

          {markMode === "grid" ? (
            <MarkPalette cell={markCell} onToggle={onToggleMark} />
          ) : (
            <>
              <ul className="mt-3 flex flex-wrap gap-2">
                {shown.map((mask) => {
                  const digits = maskToDigits(mask);
                  const dimmed = eliminated.some((digit) => digits.includes(digit));
                  return (
                    <li
                      key={mask}
                      className={[
                        "rounded-control border border-line bg-surface px-2 py-1 text-sm tnum text-ink",
                        dimmed ? "opacity-50" : "",
                      ].join(" ")}
                    >
                      {digits.map((digit) => (
                        <span
                          key={digit}
                          className={eliminated.includes(digit) ? "text-ink-faint line-through" : ""}
                        >
                          {digit}
                          {digit !== digits[digits.length - 1] ? " " : ""}
                        </span>
                      ))}
                    </li>
                  );
                })}
              </ul>

              {hiddenCount > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
                  <span>{solver("hiddenByElimination", { count: hiddenCount })}</span>
                  <button
                    type="button"
                    aria-pressed={showAll}
                    onClick={() => setShowAll((value) => !value)}
                    className="h-9 rounded-control border border-line px-2 text-xs font-medium text-ink-muted hover:border-line-strong hover:text-ink"
                  >
                    {showAll ? solver("hideEliminated") : solver("showAllCombinations")}
                  </button>
                </div>
              )}

              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                  {solver("ruledOut")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DIGITS.map((digit) => {
                    const isEliminated = eliminated.includes(digit);
                    const isUsed = usedDigits.has(digit);
                    return (
                      <button
                        key={digit}
                        type="button"
                        data-testid={`clue-digit-${digit}`}
                        disabled={!isUsed}
                        aria-pressed={isEliminated}
                        aria-label={
                          isUsed
                            ? `${digit}${isEliminated ? ` — ${solver("ruledOut")}` : ""}`
                            : solver("digitUnused", { digit })
                        }
                        onClick={() => onToggleDigit(digit)}
                        className={[
                          "h-11 w-11 rounded-control border text-sm font-medium tnum transition-colors",
                          isEliminated
                            ? "border-accent bg-accent-soft text-ink line-through"
                            : "border-line bg-surface text-ink hover:border-line-strong",
                          "disabled:cursor-not-allowed disabled:opacity-35",
                        ].join(" ")}
                      >
                        {digit}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? solver("copied") : solver("copySolution")}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              data-testid="mark-undo"
            >
              {solver("undo")}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onResetRun}
              disabled={eliminated.length === 0}
            >
              {solver("resetRunEliminations")}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onResetAll}
              disabled={Object.keys(eliminations).length === 0}
            >
              {solver("resetAllEliminations")}
            </Button>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? solver("copied") : ""}
          </p>
          <div className="h-10 sm:h-6">{copied && <SupportInline />}</div>
        </>
      )}
      </div>
    </Card>
  );
}
