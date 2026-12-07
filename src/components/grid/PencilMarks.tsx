import type { CellMarks } from "@/lib/kakuro/marks";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Keeps every mark inside its cell at 30-40px cell sizes without overlapping. */
export function markFontSize(cellSize: number): number {
  return Math.min(12, Math.max(8, Math.round(cellSize / 3.4)));
}

/**
 * Read-only 3x3 candidate layer drawn inside a white cell. The click target is
 * the per-cell palette: a third of a 30-40px cell is far below the 24px minimum
 * touch target, so these digits stay presentational and `aria-hidden`.
 */
export function PencilMarks({
  marks,
  cellSize,
}: {
  marks: CellMarks;
  cellSize: number;
}) {
  const struck = new Set(marks.struck);
  const present = new Set(marks.digits);

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      data-marks={marks.digits.join(",")}
      data-struck={marks.struck.join(",")}
      className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 p-[1px] leading-none tnum"
      style={{ fontSize: markFontSize(cellSize) }}
    >
      {DIGITS.map((digit) => (
        <span
          key={digit}
          className={[
            "flex items-center justify-center",
            !present.has(digit)
              ? "text-transparent"
              : struck.has(digit)
                ? "text-ink-faint/60 line-through decoration-1"
                : "text-ink-muted",
          ].join(" ")}
        >
          {present.has(digit) ? digit : ""}
        </span>
      ))}
    </div>
  );
}
