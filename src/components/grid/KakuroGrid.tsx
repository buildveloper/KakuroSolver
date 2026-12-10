"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Cell, Grid } from "@/lib/kakuro/types";
import type { CellMarks } from "@/lib/kakuro/marks";
import { cellIndex } from "@/lib/kakuro/grid";
import { combinationInfo } from "@/lib/kakuro/combinations";
import { PencilMarks } from "@/components/grid/PencilMarks";

export type GridInteraction = "play" | "clue-edit";

interface KakuroGridProps {
  grid: Grid;
  onChange: (grid: Grid) => void;
  selected: number | null;
  onSelect: (index: number | null) => void;
  selectedClue?: { cellIndex: number; direction: "across" | "down" } | null;
  onSelectClue?: (cellIndex: number, direction: "across" | "down") => void;
  /**
   * "play" selects a clue and opens its combination panel; "clue-edit" opens
   * the total box for the half that was clicked and lets a click on a cell
   * draw or erase a wall.
   */
  interaction?: GridInteraction;
  onToggleWall?: (index: number) => void;
  highlight?: number[];
  activeDigit?: number | null;
  readOnly?: boolean;
  invalidCells?: number[];
  onFocusRun?: (index: number) => void;
  marks?: Record<number, CellMarks>;
  labels: {
    grid: (width: number, height: number) => string;
    black: (across: number | null, down: number | null) => string;
    whiteEmpty: (row: number, column: number) => string;
    whiteValue: (value: number, row: number, column: number) => string;
    whiteMarks: (digits: string, row: number, column: number) => string;
  };
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function KakuroGrid({
  grid,
  onChange,
  selected,
  onSelect,
  selectedClue = null,
  onSelectClue,
  interaction = "play",
  onToggleWall,
  highlight = [],
  activeDigit = null,
  readOnly = false,
  invalidCells = [],
  onFocusRun,
  marks,
  labels,
}: KakuroGridProps) {
  const [editing, setEditing] = useState<{
    index: number;
    field: "across" | "down";
  } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const g = useTranslations("grid");

  const highlightSet = useMemo(() => new Set(highlight), [highlight]);
  const invalidSet = useMemo(() => new Set(invalidCells), [invalidCells]);

  const setCell = useCallback(
    (index: number, patch: Partial<Cell>) => {
      const cells = grid.cells.map((cell, i) =>
        i === index ? { ...cell, ...patch } : cell,
      );
      onChange({ ...grid, cells });
    },
    [grid, onChange],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (selected == null || readOnly) return;

      const row = Math.floor(selected / grid.width);
      const col = selected % grid.width;
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (event.key === "ArrowRight" && col + 1 < grid.width) {
        event.preventDefault();
        onSelect(cellIndex(grid, row, col + 1));
      } else if (event.key === "ArrowLeft" && col > 0) {
        event.preventDefault();
        onSelect(cellIndex(grid, row, col - 1));
      } else if (event.key === "ArrowDown" && row + 1 < grid.height) {
        event.preventDefault();
        onSelect(cellIndex(grid, row + 1, col));
      } else if (event.key === "ArrowUp" && row > 0) {
        event.preventDefault();
        onSelect(cellIndex(grid, row - 1, col));
      } else if (!isTyping && /^[1-9]$/.test(event.key)) {
        if (grid.cells[selected].kind === "white") {
          event.preventDefault();
          const digit = Number(event.key);
          setCell(selected, { value: grid.cells[selected].value === digit ? null : digit });
        }
      } else if (!isTyping && (event.key === "Backspace" || event.key === "Delete")) {
        if (grid.cells[selected].kind === "white") {
          event.preventDefault();
          setCell(selected, { value: null });
        }
      } else if (event.key === "Escape") {
        onSelect(null);
        setEditing(null);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, grid, onSelect, readOnly, setCell]);

  const step = useMemo(() => {
    const total = Math.max(grid.width, grid.height);
    if (total <= 9) return 40;
    if (total <= 13) return 36;
    return 30;
  }, [grid.width, grid.height]);

  function handleCellClick(index: number) {
    const cell = grid.cells[index];
    setEditing(null);

    if (cell.kind === "black") {
      // In clue-edit mode a blank black cell is a wall to erase. Cells that
      // already hold totals are kept, so a stray click cannot destroy clues.
      const empty = cell.across == null && cell.down == null;
      const row = Math.floor(index / grid.width);
      const col = index % grid.width;
      const border =
        row === 0 || col === 0 || row === grid.height - 1 || col === grid.width - 1;
      if (interaction === "clue-edit" && onToggleWall && empty && !border) {
        onToggleWall(index);
        return;
      }

      const direction =
        cell.across != null && cell.across > 0
          ? "across"
          : cell.down != null && cell.down > 0
            ? "down"
            : null;
      if (direction && onSelectClue && interaction === "play") {
        onSelectClue(index, direction);
        return;
      }
      onSelect(index);
      return;
    }

    if (interaction === "clue-edit" && onToggleWall) {
      const row = Math.floor(index / grid.width);
      const col = index % grid.width;
      const border =
        row === 0 || col === 0 || row === grid.height - 1 || col === grid.width - 1;
      if (!border) {
        setEditing(null);
        onToggleWall(index);
        return;
      }
    }

    onSelect(index);
    if (onFocusRun) onFocusRun(index);
  }

  function handleClueEdit(index: number, field: "across" | "down") {
    if (readOnly) return;
    setEditing({ index, field });
  }

  function closeEditor() {
    setEditing(null);
  }

  const cellSize = step;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        ref={gridRef}
        role="grid"
        aria-label={labels.grid(grid.width, grid.height)}
        className="mx-auto w-full min-w-0 max-w-full overflow-x-auto rounded-card border border-line bg-line p-[1px]"
        style={{ touchAction: "manipulation" }}
      >
        <div
          className="grid gap-px"
          style={{
            gridTemplateColumns: `repeat(${grid.width}, minmax(${cellSize}px, 1fr))`,
            minWidth: grid.width * cellSize,
          }}
        >
          {grid.cells.map((cell, index) => {
            const row = Math.floor(index / grid.width);
            const col = index % grid.width;
            const isSelected = selected === index;
            const isHighlighted = highlightSet.has(index);
            const isInvalid = invalidSet.has(index);
            const cellMarks = cell.kind === "white" ? marks?.[index] : undefined;

            if (cell.kind === "black") {
              const selectedDirection =
                selectedClue?.cellIndex === index ? selectedClue.direction : null;
              return (
                <BlackCell
                  key={index}
                  cell={cell}
                  size={cellSize}
                  selected={isSelected}
                  invalid={isInvalid}
                  editing={
                    editing?.index === index ? editing.field : null
                  }
                  selectedDirection={selectedDirection}
                  interaction={interaction}
                  onSelectDirection={(field) => onSelectClue?.(index, field)}
                  onEdit={(field) => handleClueEdit(index, field)}
                  onEnter={handleCellClick.bind(null, index)}
                  onChange={(patch) => setCell(index, patch)}
                  onClose={closeEditor}
                  label={labels.black(cell.across ?? null, cell.down ?? null)}
                  acrossLabel={g("acrossClue")}
                  downLabel={g("downClue")}
                />
              );
            }

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                aria-selected={isSelected}
                aria-label={
                  cell.value != null
                    ? labels.whiteValue(cell.value, row + 1, col + 1)
                    : cellMarks
                      ? labels.whiteMarks(cellMarks.digits.join(", "), row + 1, col + 1)
                      : labels.whiteEmpty(row + 1, col + 1)
                }
                onClick={() => handleCellClick(index)}
                className={[
                  "relative flex items-center justify-center font-sans tnum transition-colors duration-[120ms]",
                  isSelected
                    ? "bg-accent-soft ring-2 ring-accent ring-inset"
                    : isHighlighted
                      ? "bg-accent-soft/50"
                      : "bg-grid-white hover:bg-accent-soft/30",
                ].join(" ")}
                style={{ height: cellSize }}
              >
                {cell.value != null ? (
                  <span
                    className={[
                      "font-medium",
                      cellSize >= 36 ? "text-base" : "text-sm",
                      activeDigit != null && cell.value === activeDigit
                        ? "text-accent"
                        : "text-ink",
                    ].join(" ")}
                  >
                    {cell.value}
                  </span>
                ) : cellMarks ? (
                  <PencilMarks marks={cellMarks} cellSize={cellSize} />
                ) : (
                  <span className="text-ink-faint/40 text-xs">·</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!readOnly && (
        <DigitPad
          value={selected != null ? grid.cells[selected].value ?? null : null}
          disabled={selected == null || grid.cells[selected].kind !== "white"}
          onPick={(digit) => {
            if (selected == null) return;
            setCell(selected, { value: digit === grid.cells[selected].value ? null : digit });
          }}
          onClear={() => {
            if (selected == null) return;
            setCell(selected, { value: null });
          }}
        />
      )}
    </div>
  );
}

function BlackCell({
  cell,
  size,
  selected,
  invalid,
  editing,
  selectedDirection,
  interaction,
  onSelectDirection,
  onEdit,
  onEnter,
  onChange,
  onClose,
  label,
  acrossLabel,
  downLabel,
}: {
  cell: Cell;
  size: number;
  selected: boolean;
  invalid: boolean;
  editing: "across" | "down" | null;
  selectedDirection: "across" | "down" | null;
  interaction: GridInteraction;
  onSelectDirection: (field: "across" | "down") => void;
  onEdit: (field: "across" | "down") => void;
  onEnter: () => void;
  onChange: (patch: Partial<Cell>) => void;
  onClose: () => void;
  label: string;
  acrossLabel: string;
  downLabel: string;
}) {
  const hasAcross = cell.across != null && cell.across > 0;
  const hasDown = cell.down != null && cell.down > 0;

  return (
    <div
      role="gridcell"
      aria-label={label}
      className={[
        "relative",
        selected ? "outline outline-2 outline-accent outline-offset-[-2px]" : "",
        invalid ? "outline outline-2 outline-danger outline-offset-[-2px]" : "",
      ].join(" ")}
      style={{ height: size, background: "var(--color-grid-black)" }}
      onClick={onEnter}
    >
      <div className="absolute inset-0 flex flex-col justify-between p-[1px]">
        <button
          type="button"
          tabIndex={0}
          aria-pressed={selectedDirection === "across"}
          onClick={(e) => {
            e.stopPropagation();
            if (interaction === "clue-edit" || selectedDirection === "across") {
              onEdit("across");
              return;
            }
            onSelectDirection("across");
          }}
          className={[
            "flex flex-1 items-start justify-end rounded-[2px] pe-[2px] text-[10px] leading-none",
            selectedDirection === "across"
              ? "bg-accent font-semibold text-surface"
              : "text-surface/95 hover:text-accent-soft",
          ].join(" ")}
          aria-label={`${acrossLabel}${hasAcross ? ` ${cell.across}` : ""}`}
        >
          {hasAcross ? cell.across : ""}
        </button>
        <button
          type="button"
          tabIndex={0}
          aria-pressed={selectedDirection === "down"}
          onClick={(e) => {
            e.stopPropagation();
            if (interaction === "clue-edit" || selectedDirection === "down") {
              onEdit("down");
              return;
            }
            onSelectDirection("down");
          }}
          className={[
            "flex flex-1 items-end justify-start rounded-[2px] ps-[2px] text-[10px] leading-none",
            selectedDirection === "down"
              ? "bg-accent font-semibold text-surface"
              : "text-surface/95 hover:text-accent-soft",
          ].join(" ")}
          aria-label={`${downLabel}${hasDown ? ` ${cell.down}` : ""}`}
        >
          {hasDown ? cell.down : ""}
        </button>
      </div>

      {editing && (
        <ClueEditor
          field={editing}
          initial={editing === "across" ? cell.across ?? null : cell.down ?? null}
          onCommit={(value) => {
            onChange(editing === "across" ? { across: value } : { down: value });
            onClose();
          }}
          onClose={onClose}
        />
      )}
    </div>
  );
}

function ClueEditor({
  field,
  initial,
  onCommit,
  onClose,
}: {
  field: "across" | "down";
  initial: number | null;
  onCommit: (value: number | null) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(initial != null ? String(initial) : "");
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  const g = useTranslations("grid");

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  function close() {
    if (done.current) return;
    done.current = true;
    onClose();
  }

  function commit() {
    if (done.current) return;
    done.current = true;

    const trimmed = value.trim();
    if (trimmed === "") {
      onCommit(null);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 45) {
      onCommit(null);
      return;
    }
    onCommit(parsed);
  }

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      value={value}
      onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, "").slice(0, 2))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commit();
          return;
        }
        if (e.key === "Escape") {
          done.current = true;
          onClose();
        }
        e.stopPropagation();
      }}
      aria-label={field === "across" ? g("acrossTotal") : g("downTotal")}
      className="absolute inset-0 z-10 w-full rounded-[2px] border border-accent bg-raised px-[2px] text-center text-[11px] font-medium text-ink outline-none"
    />
  );
}

function DigitPad({
  value,
  disabled,
  onPick,
  onClear,
}: {
  value: number | null;
  disabled: boolean;
  onPick: (digit: number) => void;
  onClear: () => void;
}) {
  const g = useTranslations("grid");
  return (
    <div className="flex flex-wrap items-center gap-1" aria-label={g("digits")}>
      {DIGITS.map((digit) => (
        <button
          key={digit}
          type="button"
          disabled={disabled}
          aria-pressed={value === digit}
          onClick={() => onPick(digit)}
          className={[
            "h-9 w-9 rounded-control border text-sm font-medium tnum transition-colors duration-[120ms]",
            value === digit
              ? "border-accent bg-accent text-surface"
              : "border-line bg-surface text-ink hover:border-line-strong disabled:opacity-40",
          ].join(" ")}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        onClick={onClear}
        className="h-9 rounded-control border border-line bg-surface px-3 text-sm text-ink-muted transition-colors hover:border-line-strong disabled:opacity-40"
      >
        {g("clear")}
      </button>
    </div>
  );
}

export function useRunCombinationSummary(grid: Grid, index: number | null) {
  return useMemo(() => {
    if (index == null) return null;
    const cell = grid.cells[index];
    if (!cell || cell.kind !== "white") return null;

    const row = Math.floor(index / grid.width);
    const col = index % grid.width;

    let startCol = col;
    while (startCol > 0 && grid.cells[row * grid.width + startCol - 1].kind === "white") startCol--;
    let endCol = col;
    while (
      endCol < grid.width - 1 &&
      grid.cells[row * grid.width + endCol + 1].kind === "white"
    )
      endCol++;

    let startRow = row;
    while (startRow > 0 && grid.cells[(startRow - 1) * grid.width + col].kind === "white") startRow--;
    let endRow = row;
    while (
      endRow < grid.height - 1 &&
      grid.cells[(endRow + 1) * grid.width + col].kind === "white"
    )
      endRow++;

    const acrossClue =
      startCol > 0 ? grid.cells[row * grid.width + startCol - 1].across ?? null : null;
    const downClue =
      startRow > 0 ? grid.cells[(startRow - 1) * grid.width + col].down ?? null : null;

    const acrossLen = endCol - startCol + 1;
    const downLen = endRow - startRow + 1;

    return {
      across: acrossClue
        ? { length: acrossLen, sum: acrossClue, info: combinationInfo(acrossLen, acrossClue) }
        : null,
      down: downClue
        ? { length: downLen, sum: downClue, info: combinationInfo(downLen, downClue) }
        : null,
    };
  }, [grid, index]);
}
