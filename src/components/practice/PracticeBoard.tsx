"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { Solver } from "@/components/solver/Solver";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, Skeleton } from "@/components/ui/Card";
import { AdSlot } from "@/components/monetization/AdSlot";
import { hasConvex } from "@/components/providers/ConvexClientProvider";
import { useRealmFeedback } from "@/components/world/RealmFeedbackProvider";

export function PracticeBoard() {
  const t = useTranslations("practice");

  if (!hasConvex()) {
    return <EmptyState title={t("title")} description={t("needsConnection")} />;
  }

  return <ConnectedPractice />;
}

function ConnectedPractice() {
  const t = useTranslations("practice");
  const next = useQuery(api.practice.nextPuzzle, {});
  const me = useQuery(api.users.me, {});
  const rating = useQuery(api.practice.myRating, {});
  const submit = useMutation(api.practice.submitPractice);
  const { showConquest } = useRealmFeedback();

  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<{
    rating: number;
    previous: number;
    delta: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const puzzleKey = next && next.ok ? next.puzzleId : null;
  useEffect(() => {
    // The clock for the give-up path; a win takes its time from the solver.
    setStartedAt(puzzleKey ? Date.now() : null);
  }, [puzzleKey]);

  if (me === undefined || next === undefined) return <Skeleton className="h-72 w-full" />;

  if (me === null) {
    return (
      <Card className="p-6">
        <h2 className="font-display text-lg font-semibold text-ink">{t("signInTitle")}</h2>
        <p className="mt-2 text-sm text-ink-muted">{t("signInBody")}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface hover:opacity-90"
          >
            {t("createAccount")}
          </Link>
          <Link
            href="/login"
            className="rounded-control border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink"
          >
            {t("signIn")}
          </Link>
        </div>
        <p className="mt-5 text-sm text-ink-faint">{t("solverStillFree")}</p>
      </Card>
    );
  }

  if (!next.ok) {
    return (
      <EmptyState
        title={t("bankEmpty")}
        description={t("bankEmptyBody")}
        action={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            {t("retry")}
          </Button>
        }
      />
    );
  }

  // Captured as a const so the discriminated-union narrowing survives into the
  // callbacks below; narrowing on `next` itself does not cross the closure.
  const puzzle = next;

  async function submitAttempt(gaveUp: boolean, seconds: number, values?: number[]) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await submit({
        puzzleId: puzzle.puzzleId,
        seconds,
        values,
        gaveUp,
      });
      if (result.ok) {
        setOutcome({ rating: result.rating, previous: result.previous, delta: result.delta });
        if ("world" in result && result.world) showConquest(result.world);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-surface p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-faint">{t("yourRating")}</p>
          <p className="font-display text-2xl font-semibold tnum text-ink">
            {rating?.rating ?? puzzle.rating}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-faint">{t("puzzleRating")}</p>
          <p className="text-2xl font-semibold tnum text-ink-muted">{puzzle.puzzleRating}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-faint">{t("level")}</p>
          <p className="text-2xl font-semibold text-ink-muted">
            {t(`level_${puzzle.level}` as never)}
          </p>
        </div>
        {rating && (
          <p className="ms-auto text-sm text-ink-faint">
            {t("progress", { solved: rating.solved, attempted: rating.attempted })}
          </p>
        )}
      </div>

      {outcome && (
        <p role="status" className="rounded-control border border-line px-4 py-3 text-sm text-ink-muted">
          {t("recorded", {
            delta: outcome.delta,
            rating: outcome.rating,
            from: outcome.previous,
            to: outcome.rating,
          })}
        </p>
      )}

      <Solver
        initialGrid={puzzle.grid}
        mode="practice"
        difficulty={puzzle.difficulty}
        onChecked={(_outcome, seconds, values) => {
          void submitAttempt(false, seconds, values);
        }}
      />

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>{t("nextPuzzle")}</Button>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => {
            const seconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0;
            void submitAttempt(true, seconds);
          }}
        >
          {t("gaveUp")}
        </Button>
      </div>

      <p className="text-sm text-ink-faint">{t("ratingNote")}</p>

      <AdSlot slot="practice-below" />
    </div>
  );
}
