"use client";

import { useTranslations } from "next-intl";
import type { SolveStep } from "@/lib/kakuro/types";
import { Button } from "@/components/ui/Button";

interface StepListProps {
  steps: SolveStep[];
  current: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onPlay: () => void;
  playing: boolean;
  showAll: boolean;
  lockedCount?: number;
}

export function StepList({
  steps,
  current,
  onSelect,
  onPrev,
  onNext,
  onPlay,
  playing,
  lockedCount = 0,
}: StepListProps) {
  const t = useTranslations("solver");
  const common = useTranslations("common");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-ink">
          {t("steps")}
        </h3>
        <span className="text-sm tnum text-ink-faint">
          {t("stepOf", { current: current + 1, total: steps.length })}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onPrev}
          disabled={current === 0}
          aria-label={t("prev")}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onPlay}
          aria-label={playing ? t("pause") : t("play")}
        >
          {playing ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 1l9 5-9 5z" fill="currentColor" />
            </svg>
          )}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onNext}
          disabled={current >= steps.length - 1}
          aria-label={t("next")}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
        <div className="ms-auto text-xs text-ink-faint">
          {steps[current] ? steps[current].kind.replace(/-/g, " ") : ""}
        </div>
      </div>

      <ol className="max-h-72 overflow-y-auto pe-1">
        {steps.map((step, index) => (
          <li key={step.index}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={index === current ? "step" : undefined}
              className={[
                "flex w-full items-start gap-2 rounded-control px-2 py-2 text-start text-sm transition-colors",
                index === current
                  ? "bg-accent-soft text-ink"
                  : "text-ink-muted hover:bg-surface hover:text-ink",
              ].join(" ")}
            >
              <span className="mt-0.5 w-5 shrink-0 text-xs tnum text-ink-faint">
                {index + 1}
              </span>
              <span className="flex-1">
                <StepText step={step} />
              </span>
            </button>
          </li>
        ))}
        {lockedCount > 0 && (
          <li className="mt-2 rounded-control border border-dashed border-line px-3 py-3">
            <p className="text-sm text-ink-muted">
              {t("freeStepsLimit", { limit: steps.length })}
            </p>
            <Button size="sm" className="mt-2" onClick={() => {}}>
              {t("unlockSteps")}
            </Button>
          </li>
        )}
      </ol>
    </div>
  );
}

function StepText({ step }: { step: SolveStep }) {
  const args = step.reasonArgs ?? {};

  switch (step.kind) {
    case "naked-single":
      return (
        <>
          Place <strong className="text-ink">{String(args.digit)}</strong> — only digit
          left for its runs.
        </>
      );
    case "hidden-single":
      return (
        <>
          Place <strong className="text-ink">{String(args.digit)}</strong> — no other cell
          in a {String(args.len)}-cell run can hold it.
        </>
      );
    case "unique-combo":
      return (
        <>
          Place <strong className="text-ink">{String(args.digit)}</strong> — the{" "}
          {String(args.len)}-cell total of {String(args.sum)} has one combination only.
        </>
      );
    case "combo-elimination":
      return (
        <>
          Remove{" "}
          <strong className="text-ink">
            {(step.eliminated ?? []).join(", ")}
          </strong>{" "}
          — impossible in a {String(args.len)}-cell run totalling {String(args.sum)}.
        </>
      );
    case "intersection":
      return step.value != null ? (
        <>
          Place <strong className="text-ink">{String(step.value)}</strong> — the only
          digit both crossing runs allow here.
        </>
      ) : (
        <>
          Remove{" "}
          <strong className="text-ink">{(step.eliminated ?? []).join(", ")}</strong> —
          the crossing runs do not both allow them.
        </>
      );
    case "guess":
      return (
        <>
          Try <strong className="text-ink">{String(args.digit)}</strong> — no forced
          deduction is available, so this branch is tested.
        </>
      );
    case "solved":
      return <strong className="text-ok">Solved — every run matches its clue.</strong>;
    default:
      return <>{step.reasonKey}</>;
  }
}
