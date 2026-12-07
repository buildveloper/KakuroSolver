"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import type { CellMarks } from "@/lib/kakuro/marks";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface MarkCell {
  row: number;
  column: number;
  marks: CellMarks;
}

/**
 * The one-click target for pencil marks. A 3x3 layout inside a 30-40px cell
 * would leave 10-13px targets, so the cell only displays the marks and this
 * row of 44px buttons does the toggling. The glyphs stay visible in both
 * states, so every removal is reversible with the same click.
 */
export function MarkPalette({
  cell,
  onToggle,
}: {
  cell: MarkCell | null;
  onToggle: (digit: number) => void;
}) {
  const solver = useTranslations("solver");
  const groupRef = useRef<HTMLDivElement>(null);

  function moveFocus(step: number) {
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>(
      "button[data-mark-digit]",
    );
    if (!buttons || buttons.length === 0) return;
    const current = Array.from(buttons).indexOf(document.activeElement as HTMLButtonElement);
    const next = Math.min(buttons.length - 1, Math.max(0, current + step));
    buttons[next]?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    // The grid listens for arrows on window; keep focus inside the palette.
    event.preventDefault();
    event.stopPropagation();
    moveFocus(event.key === "ArrowRight" ? 1 : -1);
  }

  return (
    <div className="mt-4 border-t border-line pt-3">
      {cell == null ? (
        <p className="text-sm text-ink-muted">{solver("markPickCell")}</p>
      ) : cell.marks.digits.length === 0 ? (
        <p className="text-sm text-ink-muted">{solver("marksNone")}</p>
      ) : (
        <>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
            {solver("marksForCell", { row: cell.row, column: cell.column })}
          </p>
          <p className="mt-1 text-xs text-ink-faint">{solver("marksHint")}</p>
          <div
            ref={groupRef}
            role="group"
            aria-label={solver("marksForCell", { row: cell.row, column: cell.column })}
            onKeyDown={onKeyDown}
            className="mt-2 flex flex-wrap gap-2"
          >
            {DIGITS.map((digit) => {
              const isCandidate = cell.marks.digits.includes(digit);
              if (!isCandidate) return null;
              const isStruck = cell.marks.struck.includes(digit);
              return (
                <button
                  key={digit}
                  type="button"
                  data-mark-digit={digit}
                  data-testid={`mark-cell-${digit}`}
                  aria-pressed={isStruck}
                  aria-label={solver(isStruck ? "markStruck" : "markCandidate", { digit })}
                  onClick={() => onToggle(digit)}
                  className={[
                    "h-11 w-11 rounded-control border text-sm font-medium tnum transition-colors",
                    isStruck
                      ? "border-accent bg-accent-soft text-ink line-through"
                      : "border-line bg-surface text-ink hover:border-line-strong",
                  ].join(" ")}
                >
                  {digit}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
