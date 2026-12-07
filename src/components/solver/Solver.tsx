"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { useTranslations } from "next-intl";
import type { Grid, RunDirection, SolveResult } from "@/lib/kakuro/types";
import { solveGrid } from "@/lib/kakuro/solver";
import { colOf, rowOf, runLookup, runsForClue, validateGrid } from "@/lib/kakuro/grid";
import { marksForRun } from "@/lib/kakuro/marks";
import { setMarkMode, useMarkMode } from "@/lib/kakuro/markMode";
import { encodeGrid } from "@/lib/kakuro/encode";
import {
  cluesChanged,
  commitEliminations,
  emptyHistory,
  resetAllEliminations,
  resetRunEliminations,
  runKey,
  toggleEliminatedDigit,
  undoEliminations,
  type EliminationHistory,
} from "@/lib/kakuro/eliminations";
import { api } from "../../../convex/_generated/api";
import { KakuroGrid, useRunCombinationSummary } from "@/components/grid/KakuroGrid";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, ErrorState } from "@/components/ui/Card";
import { StepList } from "@/components/solver/StepList";
import { CombinationPanel } from "@/components/solver/CombinationPanel";
import { ClueCombinationPanel } from "@/components/solver/ClueCombinationPanel";
import { SolverToolbar } from "@/components/solver/SolverToolbar";
import { StatsBar } from "@/components/solver/StatsBar";
import { OcrImport } from "@/components/solver/OcrImport";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

export interface SolverProps {
  initialGrid: Grid;
  maxSize?: number;
  mode?: "custom" | "daily" | "practice";
  dateKey?: string;
  onSolved?: (result: SolveResult, seconds: number) => void;
  onSave?: (grid: Grid) => void;
  onShare?: (grid: Grid) => void;
  onUpload?: () => void;
}

export function Solver({
  initialGrid,
  maxSize = 21,
  mode = "custom",
  dateKey,
  onSolved,
  onSave,
  onShare,
  onUpload,
}: SolverProps) {
  const t = useTranslations("solver");
  const a11y = useTranslations("a11y");
  const common = useTranslations("common");

  const recordSolve = useMutation(api.stats.recordSolve);
  const savePuzzle = useMutation(api.stats.savePuzzle);
  const connected = hasConvex();

  const [grid, setGrid] = useState<Grid>(initialGrid);
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedClue, setSelectedClue] = useState<{
    cellIndex: number;
    direction: RunDirection;
  } | null>(null);
  const [eliminationsHistory, setEliminationsHistory] =
    useState<EliminationHistory>(emptyHistory);
  const eliminations = eliminationsHistory.present;
  const [result, setResult] = useState<SolveResult | null>(null);
  const [revealed, setRevealed] = useState<Grid | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [markNotice, setMarkNotice] = useState<string | null>(null);
  const v = useTranslations("validation");
  const [ocrOpen, setOcrOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const solverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGrid(initialGrid);
    setSelected(null);
    setSelectedClue(null);
    setEliminationsHistory(emptyHistory());
    setResult(null);
    setRevealed(null);
    setStepIndex(0);
    setElapsed(0);
  }, [initialGrid]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (startedAt == null) return;
    timerRef.current = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [startedAt]);

  const visibleSteps = useMemo(() => result?.steps ?? [], [result]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= visibleSteps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIndex((i) => i + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, visibleSteps.length]);

  const validation = useMemo(() => validateGrid(grid), [grid]);
  const runSummary = useRunCombinationSummary(grid, selected);
  const activeStep = visibleSteps[stepIndex];
  const clueRuns = useMemo(() => {
    if (!selectedClue) return [];
    return runsForClue(grid, selectedClue.cellIndex);
  }, [grid, selectedClue]);
  const selectedRun = useMemo(() => {
    if (!selectedClue) return null;
    return clueRuns.find((run) => run.direction === selectedClue.direction) ?? clueRuns[0] ?? null;
  }, [clueRuns, selectedClue]);

  const highlight = useMemo(() => {
    if (selectedRun) return [selectedRun.startIndex, ...selectedRun.cells];
    const set = new Set<number>();
    if (activeStep?.cell != null) set.add(activeStep.cell);
    if (activeStep?.run) for (const idx of activeStep.run.cells) set.add(idx);
    return [...set];
  }, [selectedRun, activeStep]);

  const runIndex = useMemo(() => runLookup(grid), [grid]);
  const markMode = useMarkMode();
  const marks = useMemo(() => {
    if (!selectedRun || revealed || markMode !== "grid") return undefined;
    return marksForRun(grid, selectedRun, runIndex, eliminations);
  }, [grid, selectedRun, runIndex, eliminations, revealed, markMode]);

  const markPaletteCell = useMemo(() => {
    if (!selectedRun || selected == null) return null;
    const cellMarks = marks?.[selected];
    if (!cellMarks) return null;
    return {
      row: rowOf(grid, selected) + 1,
      column: colOf(grid, selected) + 1,
      marks: cellMarks,
    };
  }, [grid, marks, selected, selectedRun]);

  const toggleMark = useCallback(
    (digit: number) => {
      if (!selectedRun || selected == null) return;
      const key = runKey(selectedRun);
      const isStruck = (eliminations[key] ?? []).includes(digit);
      setEliminationsHistory((history) =>
        commitEliminations(history, toggleEliminatedDigit(history.present, key, digit)),
      );
      if (markPaletteCell) {
        setMarkNotice(
          t(isStruck ? "markRestored" : "markRemoved", {
            digit,
            row: markPaletteCell.row,
            column: markPaletteCell.column,
          }),
        );
      }
    },
    [selectedRun, selected, eliminations, markPaletteCell, t],
  );

  const canUndo = eliminationsHistory.past.length > 0;
  const handleUndoEliminations = useCallback(() => {
    setEliminationsHistory(undoEliminations);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey) return;
      if (event.key.toLowerCase() !== "z") return;
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable === true;
      // Leave native undo alone while the clue editor (or any field) has focus.
      if (typing || !canUndo) return;
      event.preventDefault();
      setEliminationsHistory(undoEliminations);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canUndo]);

  const invalidCells = useMemo(
    () =>
      validation.issues
        .map((issue) => issue.cell)
        .filter((cell): cell is number => cell != null),
    [validation],
  );

  const handleSelectCell = useCallback(
    (index: number | null) => {
      // Keep the clue panel open while the visitor enters a digit in its run;
      // selecting anything outside the run still clears the clue.
      if (index != null && selectedClue && selectedRun?.cells.includes(index)) {
        setSelected(index);
        return;
      }
      setSelected(index);
      setSelectedClue(null);
    },
    [selectedClue, selectedRun],
  );

  const handleSelectClue = useCallback((cellIndex: number, direction: RunDirection) => {
    setSelected(cellIndex);
    setSelectedClue({ cellIndex, direction });
  }, []);

  const handleGridChange = useCallback(
    (next: Grid) => {
      if (cluesChanged(grid, next)) {
        setEliminationsHistory(emptyHistory());
        setSelectedClue(null);
      }
      setGrid(next);
      setResult(null);
      setStepIndex(0);
    },
    [grid],
  );

  useEffect(() => {
    if (!selectedClue) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (solverRef.current && !solverRef.current.contains(target)) {
        setSelectedClue(null);
        setSelected(null);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [selectedClue]);

  const handleSolve = useCallback(() => {
    setSelectedClue(null);
    setSelected(null);

    if (!validation.ok) {
      setResult({
        status: "invalid",
        steps: [],
        errorCode: validation.issues[0]?.code,
        errorCell: validation.issues[0]?.cell,
        elapsedMs: 0,
        techniqueCounts: {},
      });
      return;
    }

    setBusy(true);
    const wallStart = performance.now();

    window.setTimeout(() => {
      const solved = solveGrid(grid, { budgetMs: 3000, nodeCap: 40000 });
      setResult(solved);
      setStepIndex(0);
      setBusy(false);

      if (solved.status === "solved" && solved.solution) {
        setRevealed(solved.solution);
        const seconds = elapsed > 0 ? elapsed : Math.max(1, Math.round((Date.now() - (startedAt ?? Date.now())) / 1000));
        setStartedAt(null);
        onSolved?.(solved, seconds);

        if (connected && mode !== "practice") {
          void recordSolve({
            mode,
            difficulty: solved.difficulty ?? "medium",
            width: grid.width,
            height: grid.height,
            seconds,
            steps: solved.steps.length,
            hintsUsed: 0,
            aiUsed: 0,
            grid: encodeGrid(grid),
            dateKey: mode === "daily" ? dateKey : undefined,
          }).catch(() => {
            // Recording is best-effort: a signed-out or offline user still gets
            // the full solve experience.
          });
        }
      }
    }, 0);
  }, [grid, validation, onSolved, recordSolve, connected, mode, dateKey, elapsed, startedAt]);

  useEffect(() => {
    if (startedAt == null && grid.cells.some((c) => c.kind === "white" && c.value != null)) {
      setStartedAt(Date.now());
    }
  }, [grid, startedAt]);

  const displayGrid = useMemo(() => {
    if (!revealed || !result || result.status !== "solved") return grid;
    if (visibleSteps.length === 0) return grid;

    const applied = new Map<number, number>();
    for (const step of visibleSteps.slice(0, stepIndex + 1)) {
      if (step.cell != null && step.value != null) applied.set(step.cell, step.value);
    }

    return {
      ...grid,
      cells: grid.cells.map((cell, i) => {
        if (cell.kind !== "white") return cell;
        return { ...cell, value: applied.get(i) ?? null };
      }),
    };
  }, [grid, revealed, result, visibleSteps, stepIndex]);

  const handleShare = useCallback(async () => {
    const url = `${window.location.origin}/puzzle/${encodeGrid(grid)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice(t("shareCopied"));
    } catch {
      setNotice(url);
    }
    onShare?.(grid);
  }, [grid, t, onShare]);

  const handleSave = useCallback(async () => {
    if (!connected) {
      setNotice(t("noticeSavingNeedsAccount"));
      return;
    }
    try {
      const outcome = await savePuzzle({ grid, stepIndex });
      setNotice(
        outcome.saved
          ? outcome.updated
            ? t("noticePuzzleUpdated")
            : t("saved")
          : t("saveLimit", { limit: outcome.limit }),
      );
    } catch {
      setNotice(t("noticeSignInToSave"));
    }
    onSave?.(grid);
  }, [connected, savePuzzle, grid, stepIndex, t, onSave]);

  const handleOcrApply = useCallback(
    (next: Grid) => {
      setGrid(next);
      setResult(null);
      setRevealed(null);
      setStepIndex(0);
      setSelected(null);
      setSelectedClue(null);
      setEliminationsHistory(emptyHistory());
      setNotice(t("ocrReview"));
    },
    [t],
  );

  return (
    <>
      <OcrImport
        open={ocrOpen}
        onClose={() => setOcrOpen(false)}
        onApply={handleOcrApply}
      />
    <div ref={solverRef} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <SolverToolbar
          grid={grid}
          onChange={(next) => {
            setRevealed(null);
            handleGridChange(next);
          }}
          onUpload={() => setOcrOpen(true)}
          maxSize={maxSize}
        />

        <Card className="min-w-0 p-3 sm:p-4">
          <KakuroGrid
            grid={displayGrid}
            onChange={(next) => {
              if (revealed) return;
              handleGridChange(next);
            }}
            selected={selected}
            onSelect={handleSelectCell}
            selectedClue={selectedClue}
            onSelectClue={handleSelectClue}
            highlight={highlight}
            invalidCells={invalidCells}
            marks={marks}
            labels={{
              grid: (w, h) => a11y("gridLabel", { width: w, height: h }),
              black: (across, down) =>
                a11y("cellBlack", { across: across ?? "–", down: down ?? "–" }),
              whiteEmpty: (row, column) => a11y("cellWhiteEmpty", { row, column }),
              whiteValue: (value, row, column) =>
                a11y("cellWhiteValue", { value, row, column }),
              whiteMarks: (digits, row, column) =>
                a11y("cellWhiteMarks", { digits, row, column }),
            }}
          />
        </Card>

        <p className="sr-only" role="status" aria-live="polite" data-testid="marks-live">
          {markNotice ?? ""}
        </p>

        {selectedClue && selectedRun && (
          <ClueCombinationPanel
            grid={grid}
            run={selectedRun}
            runs={clueRuns}
            onSelectDirection={(direction) =>
              handleSelectClue(selectedClue.cellIndex, direction)
            }
            eliminations={eliminations}
            markCell={markPaletteCell}
            onToggleMark={toggleMark}
            markMode={markMode}
            onMarkModeChange={setMarkMode}
            canUndo={canUndo}
            onUndo={handleUndoEliminations}
            onToggleDigit={(digit) =>
              setEliminationsHistory((history) =>
                commitEliminations(
                  history,
                  toggleEliminatedDigit(history.present, runKey(selectedRun), digit),
                ),
              )
            }
            onResetRun={() =>
              setEliminationsHistory((history) =>
                commitEliminations(
                  history,
                  resetRunEliminations(history.present, runKey(selectedRun)),
                ),
              )
            }
            onResetAll={() =>
              setEliminationsHistory((history) =>
                commitEliminations(history, resetAllEliminations()),
              )
            }
            onClose={() => {
              setSelectedClue(null);
              setSelected(null);
            }}
          />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button size="lg" onClick={handleSolve} disabled={busy || grid.cells.every((c) => c.kind === "black")}>
            {busy ? t("solving") : t("solve")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setGrid({
                ...grid,
                cells: grid.cells.map((c) => ({ ...c, value: null })),
              });
              setResult(null);
              setRevealed(null);
              setStepIndex(0);
            }}
          >
            {t("reset")}
          </Button>
          <Button variant="ghost" onClick={handleShare}>
            {t("share")}
          </Button>
          <Button
            variant="ghost"
            onClick={handleSave}
            disabled={!connected}
            title={connected ? undefined : "Saving needs an account"}
          >
            {t("save")}
          </Button>
        </div>

        {notice && (
          <p role="status" className="text-sm text-ok">
            {notice}
          </p>
        )}

        {!validation.ok && grid.cells.some((c) => c.kind === "white") && (
          <ErrorState
            title={t("invalidClues")}
            description={validationDescription(validation.issues[0], v)}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <Card className="p-4">
          <StatsBar
            elapsed={elapsed}
            steps={result?.steps.length ?? 0}
            difficulty={result?.difficulty}
            techniqueCounts={result?.techniqueCounts}
          />
        </Card>

        {selectedClue == null && selected != null && runSummary && (
          <CombinationPanel across={runSummary.across} down={runSummary.down} />
        )}

        {result?.status === "solved" && (
          <Card className="p-4">
            <StepList
              steps={visibleSteps}
              current={stepIndex}
              onSelect={(index) => {
                setPlaying(false);
                setStepIndex(index);
              }}
              onPrev={() => {
                setPlaying(false);
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              onNext={() => {
                setPlaying(false);
                setStepIndex((i) => Math.min(visibleSteps.length - 1, i + 1));
              }}
              onPlay={() => setPlaying((p) => !p)}
              playing={playing}
            />
          </Card>
        )}

        {result?.status === "unsolvable" && (
          <ErrorState title={t("unsolvable")} description={t("unsolvableHelp")} />
        )}

        {result?.status === "timeout" && (
          <ErrorState title={t("timeout")} description={t("timeoutHelp")} />
        )}

        {!result && (
          <Card className="p-4">
            <p className="text-sm text-ink-muted">{t("instructions")}</p>
          </Card>
        )}
      </div>
    </div>
    </>
  );
}

export { EmptyState };

const VALIDATION_KEYS = {
  BAD_DIMENSIONS: "badDimensions",
  EMPTY_GRID: "emptyGrid",
  RUN_TOO_LONG: "runTooLong",
  RUN_NO_TOTAL: "runNoTotal",
  RUN_SUM_IMPOSSIBLE: "runSumImpossible",
  MISSING_ACROSS: "missingAcross",
  MISSING_DOWN: "missingDown",
} as const;

type ValidationTranslator = ReturnType<typeof useTranslations<"validation">>;

/** Renders a validation issue in the visitor's language, using its `reason`. */
function validationDescription(
  issue:
    | {
        reason: keyof typeof VALIDATION_KEYS;
        params?: Record<string, string | number>;
        message: string;
      }
    | undefined,
  t: ValidationTranslator,
): string {
  if (!issue) return "";
  const key = VALIDATION_KEYS[issue.reason];
  if (!key) return issue.message;

  const params: Record<string, string | number> = { ...issue.params };
  // `direction` arrives as "across" | "down"; translate the word itself.
  if (typeof params.direction === "string") {
    params.direction = t(params.direction === "down" ? "down" : "across");
  }

  // The key set mirrors the `reason` union exactly, so this is a safe lookup.
  return t(key as never, params as never);
}
