"use client";

import { useTranslations } from "next-intl";
import type { Grid } from "@/lib/kakuro/types";
import { createEmptyGrid } from "@/lib/kakuro/grid";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";

const SIZES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 19, 21];

export function SolverToolbar({
  grid,
  onChange,
  onUpload,
  maxSize = 21,
}: {
  grid: Grid;
  onChange: (grid: Grid) => void;
  onUpload?: () => void;
  maxSize?: number;
}) {
  const t = useTranslations("solver");

  function resize(size: number) {
    const next = createEmptyGrid(size, size);
    onChange(next);
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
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
    </div>
  );
}
