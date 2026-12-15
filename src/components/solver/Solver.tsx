"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { useTranslations } from "next-intl";
import type { Difficulty, Grid, RunDirection, SolveResult } from "@/lib/kakuro/types";
import { isSolvedCorrectly, solveGrid } from "@/lib/kakuro/solver";
import { colOf, mismatchedRuns, rowOf, runLookup, runsForClue, validateGrid } from "@/lib/kakuro/grid";
import { marksForRun } from "@/lib/kakuro/marks";
import { setMarkMode, useMarkMode } from "@/lib/kakuro/markMode";
import { encodeGrid } from "@/lib/kakuro/encode";
import { whiteValues } from "@/lib/kakuro/verify";
import type { WorldAwardReceipt } from "@/lib/gamification/types";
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
import {
  KakuroGrid,
  useRunCombinationSummary,
  type GridInteraction,
} from "@/components/grid/KakuroGrid";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, ErrorState } from "@/components/ui/Card";
import { StepList } from "@/components/solver/StepList";
import { CombinationPanel } from "@/components/solver/CombinationPanel";
import { ClueCombinationPanel } from "@/components/solver/ClueCombinationPanel";
import { SolverToolbar } from "@/components/solver/SolverToolbar";
import { StatsBar } from "@/components/solver/StatsBar";
import { OcrImport } from "@/components/solver/OcrImport";
import { SupportCard } from "@/components/support/SupportCard";
import { SupportInline } from "@/components/support/SupportInline";
import { useSupport } from "@/components/support/SupportProvider";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

export type CheckOutcome = "correct" | "wrong" | "incomplete";

export interface SolverProps {
  initialGrid: Grid;
  maxSize?: number;
  mode?: "custom" | "daily" | "practice";
  dateKey?: string;
  difficulty?: Difficulty;
  onSolved?: (result: SolveResult, seconds: number) => void;
  onChecked?: (outcome: CheckOutcome, seconds: number, values: number[]) => void;
  onSave?: (grid: Grid) => void;
  onShare?: (grid: Grid) => void;
  onUpload?: () => void;
  onSolveRecorded?: (result: WorldAwardReceipt | null) => void;
}

function defaultInteraction(grid: Grid, mode: "custom" | "daily" | "practice"): GridInteraction {
  if (mode !== "custom") return "play";
  const hasClue = grid.cells.some(
    (cell) => cell.kind === "black" && ((cell.across ?? 0) > 0 || (cell.down ?? 0) > 0),
  );
  return hasClue ? "play" : "clue-edit";
}

export function Solver({
  initialGrid,
  maxSize = 21,
  mode = "custom",
  dateKey,
  difficulty,
  onSolved,
  onChecked,
  onSave,
  onShare,
  onUpload,
  onSolveRecorded,
}: SolverProps) {
  const t = useTranslations("solver");
  const a11y = useTranslations("a11y");
  const common = useTranslations("common");
  const { requestSupport } = useSupport();

  const recordSolve = useMutation(api.stats.recordSolve);
  const savePuzzle = useMutation(api.stats.savePuzzle);
  const connected = hasConvex();

  // Daily and practice are check-only: pressing the primary button never
  // reveals the answer, so a time or a rating can only come from the player's
  // own digits.
  const checkOnly = mode === "daily" || mode === "practice";

  const [grid, setGrid] = useState<Grid>(initialGrid);
  const [interaction, setInteraction] = useState<GridInteraction>(() =>
    defaultInteraction(initialGrid, mode),
  );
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
  const [replaying, setReplaying] = useState(false);
  const [check, setCheck] = useState<CheckOutcome | null>(null);
  const [emptyCount, setEmptyCount] = useState(0);
  const [validationShown, setValidationShown] = useState(false);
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
    setInteraction(defaultInteraction(initialGrid, mode));
    setSelected(null);
    setSelectedClue(null);
    setEliminationsHistory(emptyHistory());
    setResult(null);
    setRevealed(null);
    setReplaying(false);
    setCheck(null);
    setEmptyCount(0);
    setValidationShown(false);
    setStepIndex(0);
    setElapsed(0);
  }, [initialGrid, mode]);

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

  /** Cells in runs that do not add up, used to point at mistakes after Check. */
  const wrongCells = useMemo(() => {
    if (check !== "wrong") return [];
    const set = new Set<number>();
    for (const run of mismatchedRuns(grid)) {
      for (const idx of run.cells) set.add(idx);
    }
    return [...set];
  }, [check, grid]);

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
      setRevealed(null);
      setReplaying(false);
      setCheck(null);
      setValidationShown(false);
      setStepIndex(0);

      // A new or cleared grid is a puzzle being entered, not solved: switch to
      // clue editing so the first click draws a wall. Typing a digit or moving
      // a mark must not change the mode.
      const hadClue = grid.cells.some(
        (cell) => cell.kind === "black" && ((cell.across ?? 0) > 0 || (cell.down ?? 0) > 0),
      );
      const hasClue = next.cells.some(
        (cell) => cell.kind === "black" && ((cell.across ?? 0) > 0 || (cell.down ?? 0) > 0),
      );
      const resized = grid.width !== next.width || grid.height !== next.height;
      if (mode === "custom" && !hasClue && (hadClue || resized)) {
        setInteraction("clue-edit");
      }
    },
    [grid, mode],
  );

  const handleToggleWall = useCallback(
    (index: number) => {
      const width = grid.width;
      const row = Math.floor(index / width);
      const cells = grid.cells.map((cell, i) => {
        if (i !== index) return cell;
        return cell.kind === "white"
          ? { kind: "black" as const, across: null, down: null, value: null }
          : { kind: "white" as const, across: null, down: null, value: null };
      });

      // A wall that appears also ends the run owned by the clue to its left
      // and the clue above it, so their totals no longer describe anything.
      if (grid.cells[index].kind === "white") {
        const left = index - 1;
        const above = index - width;
        if (index % width > 0 && cells[left]?.kind === "black") cells[left].across = null;
        if (row > 0 && cells[above]?.kind === "black") cells[above].down = null;
      }

      handleGridChange({ ...grid, cells });
      setSelected(null);
      setSelectedClue(null);
    },
    [grid, handleGridChange],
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

  const finishTimer = useCallback(() => {
    const seconds =
      elapsed > 0
        ? elapsed
        : Math.max(1, Math.round((Date.now() - (startedAt ?? Date.now())) / 1000));
    setStartedAt(null);
    return seconds;
  }, [elapsed, startedAt]);

  /**
   * Check-only mode. Nothing is revealed: the outcome comes from the digits the
   * player placed, so pressing Check early can never produce a win.
   */
  const handleCheck = useCallback(() => {
    // A confirmed solve is final; checking again would record the same solve
    // twice.
    if (check === "correct") return;

    setSelectedClue(null);
    setSelected(null);
    setValidationShown(true);

    if (!validation.ok) return;

    const empty = grid.cells.filter((cell) => cell.kind === "white" && cell.value == null).length;
    setEmptyCount(empty);

    let outcome: CheckOutcome;
    if (empty > 0) outcome = "incomplete";
    else outcome = isSolvedCorrectly(grid) ? "correct" : "wrong";

    setCheck(outcome);
    setResult(null);
    setRevealed(null);

    if (outcome === "correct") {
      const seconds = finishTimer();
      requestSupport();
      onChecked?.(outcome, seconds, whiteValues(grid));

      // The daily has no reveal path, so a correct Check is the solve. The
      // server verifies the digits against the stored solution before it counts.
      if (connected && mode === "daily" && dateKey) {
        void recordSolve({
          mode,
          difficulty: difficulty ?? "medium",
          width: grid.width,
          height: grid.height,
          seconds,
          steps: 0,
          hintsUsed: 0,
          aiUsed: 0,
          grid: encodeGrid(grid),
          values: whiteValues(grid),
          dateKey,
        })
          .then((recorded) => {
            if (recorded.recorded && "world" in recorded && recorded.world) {
              onSolveRecorded?.(recorded.world);
            } else {
              onSolveRecorded?.(null);
            }
          })
          .catch(() => {
            // Best effort: an offline or signed-out visitor still gets the check.
            onSolveRecorded?.(null);
          });
      }
    }
  }, [
    grid,
    validation,
    onChecked,
    onSolveRecorded,
    finishTimer,
    connected,
    mode,
    dateKey,
    difficulty,
    recordSolve,
    check,
    requestSupport,
  ]);

  const handleSolve = useCallback(() => {
    setSelectedClue(null);
    setSelected(null);
    setValidationShown(true);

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

    // A grid the player already completed correctly is a solve; a grid they
    // asked the solver to fill is a reveal and is never recorded.
    const solvedByPlayer = isSolvedCorrectly(grid);

    setBusy(true);

    window.setTimeout(() => {
      const solved = solveGrid(grid, { budgetMs: 3000, nodeCap: 40000 });
      setBusy(false);

      if (solved.status !== "solved" || !solved.solution) {
        setResult(solved);
        return;
      }

      // Never call a partial or inconsistent filling "Solved".
      if (!isSolvedCorrectly(solved.solution)) {
        setResult({ ...solved, status: "unsolvable", solution: undefined });
        return;
      }

      setResult(solved);
      setRevealed(solved.solution);
      setReplaying(false);
      setStepIndex(0);
      requestSupport();

      if (!solvedByPlayer) {
        setNotice(t("revealedNotRecorded"));
        return;
      }

      const seconds = finishTimer();
      onSolved?.(solved, seconds);

      if (connected && mode !== "practice") {
        void recordSolve({
          mode,
          difficulty: solved.difficulty ?? difficulty ?? "medium",
          width: grid.width,
          height: grid.height,
          seconds,
          steps: solved.steps.length,
          hintsUsed: 0,
          aiUsed: 0,
          grid: encodeGrid(grid),
          values: whiteValues(grid),
          dateKey: mode === "daily" ? dateKey : undefined,
        })
          .then((recorded) => {
            if (recorded.recorded && "world" in recorded && recorded.world) {
              onSolveRecorded?.(recorded.world);
            } else {
              onSolveRecorded?.(null);
            }
          })
          .catch(() => {
            // Recording is best-effort: a signed-out or offline user still gets
            // the full solve experience.
            onSolveRecorded?.(null);
          });
      }
    }, 0);
  }, [
    grid,
    validation,
    onSolved,
    onSolveRecorded,
    recordSolve,
    connected,
    mode,
    dateKey,
    difficulty,
    t,
    finishTimer,
    requestSupport,
  ]);

  const handlePrimary = checkOnly ? handleCheck : handleSolve;

  useEffect(() => {
    if (startedAt == null && grid.cells.some((c) => c.kind === "white" && c.value != null)) {
      setStartedAt(Date.now());
    }
  }, [grid, startedAt]);

  /**
   * The answer is shown whole on Solve. Replaying walks the deduction log, but
   * that is opt-in: a partial replay must never be mistaken for the solution.
   */
  const displayGrid = useMemo(() => {
    if (!revealed || !result || result.status !== "solved") return grid;
    if (!replaying || visibleSteps.length === 0) return revealed;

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
  }, [grid, revealed, result, replaying, visibleSteps, stepIndex]);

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
      setInteraction(defaultInteraction(next, mode));
      setResult(null);
      setRevealed(null);
      setReplaying(false);
      setCheck(null);
      setValidationShown(false);
      setStepIndex(0);
      setSelected(null);
      setSelectedClue(null);
      setEliminationsHistory(emptyHistory());
      setNotice(t("ocrReview"));
    },
    [mode, t],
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
            setReplaying(false);
            handleGridChange(next);
          }}
          onUpload={checkOnly ? undefined : () => setOcrOpen(true)}
          maxSize={maxSize}
          showChrome={!checkOnly}
          interaction={mode === "custom" ? interaction : undefined}
          onInteractionChange={mode === "custom" ? setInteraction : undefined}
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
            interaction={mode === "custom" ? interaction : "play"}
            onToggleWall={mode === "custom" ? handleToggleWall : undefined}
            highlight={highlight}
            invalidCells={[...(validationShown ? invalidCells : []), ...wrongCells]}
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

        {mode === "custom" && interaction === "clue-edit" && (
          <p className="text-sm text-ink-muted">{t("editCluesHint")}</p>
        )}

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
          <Button
            size="lg"
            onClick={handlePrimary}
            disabled={busy || grid.cells.every((c) => c.kind === "black")}
          >
            {busy ? t("solving") : checkOnly ? t("check") : t("solve")}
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
              setReplaying(false);
              setCheck(null);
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

        {check === "correct" && (
          <p role="status" className="text-sm font-medium text-ok">
            {t("checkCorrect")}
          </p>
        )}

        {check === "wrong" && (
          <p role="status" className="text-sm font-medium text-danger">
            {t("checkWrong")}
          </p>
        )}

        {check === "incomplete" && (
          <p role="status" className="text-sm text-ink-muted">
            {t("checkIncomplete", { count: emptyCount })}
          </p>
        )}

        <div className="h-10 sm:h-6">{check != null && <SupportInline />}</div>

        {validationShown && !validation.ok && grid.cells.some((c) => c.kind === "white") && (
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

        {result?.status === "solved" && visibleSteps.length > 0 && (
          <Card className="p-4">
            {replaying ? (
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs text-ink-muted">{t("replayHint")}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setPlaying(false);
                    setReplaying(false);
                    setStepIndex(0);
                  }}
                >
                  {t("backToAnswer")}
                </Button>
              </div>
            ) : (
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs text-ink-muted">{t("answerShown")}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setPlaying(false);
                    setReplaying(true);
                    setStepIndex(0);
                  }}
                >
                  {t("replaySteps")}
                </Button>
              </div>
            )}
            <StepList
              steps={visibleSteps}
              current={stepIndex}
              onSelect={(index) => {
                setPlaying(false);
                setReplaying(true);
                setStepIndex(index);
              }}
              onPrev={() => {
                setPlaying(false);
                setReplaying(true);
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              onNext={() => {
                setPlaying(false);
                setReplaying(true);
                setStepIndex((i) => Math.min(visibleSteps.length - 1, i + 1));
              }}
              onPlay={() => {
                setReplaying(true);
                setPlaying((p) => !p);
              }}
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

        {result?.status === "solved" && (
          <div className="h-10 sm:h-6">
            <SupportInline />
          </div>
        )}

        <SupportCard />

        {!result && check == null && (
          <Card className="p-4">
            <p className="text-sm text-ink-muted">
              {checkOnly ? t("checkHint") : t("instructions")}
            </p>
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
