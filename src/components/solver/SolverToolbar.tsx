"use client";

import { useTranslations } from "next-intl";
import type { Grid } from "@/lib/kakuro/types";
import { createEmptyGrid } from "@/lib/kakuro/grid";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import type { GridInteraction } from "@/components/grid/KakuroGrid";

const SIZES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 19, 21];

export function SolverToolbar({
  grid,
  onChange,
  onUpload,
  maxSize = 21,
  showChrome = true,
  interaction,
  onInteractionChange,
}: {
  grid: Grid;
  onChange: (grid: Grid) => void;
  onUpload?: () => void;
  maxSize?: number;
  /** Daily and practice get Check only, so they get no size, clear or import. */
  showChrome?: boolean;
  interaction?: GridInteraction;
  onInteractionChange?: (interaction: GridInteraction) => void;
}) {
  const t = useTranslations("solver");

  function resize(size: number) {
    const next = createEmptyGrid(size, size);
    onChange(next);
  }

  if (!showChrome && !onInteractionChange) return null;

  return (
    <div className="flex flex-wrap items-end gap-3">
      {showChrome && (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">{t("gridSize")}</span>
            <Select
              value={grid.width === grid.height ? String(grid.width) : ""}
              onChange={(e) => resize(Number(e.target.value))}
              className="w-32"
              aria-label={t("gridSize")}
            >
              {SIZES.filter((s) => s <= maxSize).map((size) => (
                <option key={size} value={size}>
                  {size} × {size}
                </option>
              ))}
            </Select>
          </label>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onChange({
                ...grid,
                cells: grid.cells.map((c) => ({ ...c, across: null, down: null, value: null })),
              });
            }}
          >
            {t("clear")}
          </Button>

          {onUpload && (
            <Button variant="secondary" size="sm" onClick={onUpload}>
              {t("upload")}
            </Button>
          )}
        </>
      )}

      {onInteractionChange && interaction && (
        <div
          className="flex gap-1 rounded-control border border-line bg-surface p-1"
          role="group"
          aria-label={t("editMode")}
        >
          {(["clue-edit", "play"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={interaction === option}
              onClick={() => onInteractionChange(option)}
              className={[
                "h-8 rounded-[4px] px-3 text-xs font-medium transition-colors",
                interaction === option
                  ? "bg-accent text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {option === "clue-edit" ? t("editMode") : t("solveMode")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
