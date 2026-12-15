"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import WorldStage from "./WorldStage";
import { ACHIEVEMENTS } from "@/lib/gamification/catalog";
import type {
  WorldAwardReceipt,
  WorldBuildingId,
} from "@/lib/gamification/types";

interface RealmFeedbackContextValue {
  showConquest: (receipt: WorldAwardReceipt) => void;
}

const RealmFeedbackContext = createContext<RealmFeedbackContextValue | null>(null);

const NOOP_CONTEXT: RealmFeedbackContextValue = {
  showConquest: () => undefined,
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ConquestDialog({
  receipt,
  onClose,
}: {
  receipt: Extract<WorldAwardReceipt, { awarded: true }>;
  onClose: () => void;
}) {
  const t = useTranslations("world");
  const dialogRef = useRef<HTMLDivElement>(null);
  const snapshot = receipt.snapshot;

  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>("[data-autofocus]");
    (first ?? dialog)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (item) => item.offsetParent !== null,
      );
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus?.();
    };
  }, [onClose]);

  const nextUnpowered = snapshot.buildings.find((building) => !building.powered);
  const newestBuilding = receipt.newBuildingIds[receipt.newBuildingIds.length - 1];
  const focusId: WorldBuildingId | undefined =
    newestBuilding ??
    nextUnpowered?.id ??
    snapshot.buildings.find((building) => building.powered)?.id ??
    snapshot.buildings[0]?.id;

  const leveledUp = receipt.newLevel > receipt.previousLevel;
  const heading = leveledUp
    ? t("celebration.levelUp", { level: receipt.newLevel })
    : t("celebration.title");

  const breakdownRows: { key: string; label: string; value: number }[] = [
    { key: "base", label: t("celebration.base"), value: receipt.breakdown.base },
    { key: "size", label: t("celebration.size"), value: receipt.breakdown.size },
    { key: "speed", label: t("celebration.speed"), value: receipt.breakdown.speed },
    { key: "noHint", label: t("celebration.noHint"), value: receipt.breakdown.noHint },
    { key: "daily", label: t("celebration.daily"), value: receipt.breakdown.daily },
    { key: "streak", label: t("celebration.streak"), value: receipt.breakdown.streak },
  ].filter((row) => row.value > 0);

  const progressPct = Math.round(snapshot.levelProgress * 100);
  const achievementColors = new Map<string, string>(
    ACHIEVEMENTS.map((item) => [item.code, item.color]),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="conquest-dialog-title"
        tabIndex={-1}
        className="conquest-dialog relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-card border border-line bg-surface shadow-xl outline-none sm:rounded-card"
      >
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          aria-label={t("celebration.close")}
          className="absolute end-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-control border border-line bg-paper/90 text-ink-muted transition-colors hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3 3l10 10M13 3L3 13"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="p-4 sm:p-6">
          <header className="pe-12">
            <p className="text-xs font-medium uppercase tracking-wide text-accent">
              {t("pointsEarned", { points: receipt.pointsEarned })}
            </p>
            <h2
              id="conquest-dialog-title"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
            >
              {heading}
            </h2>
            <p className="mt-2 max-w-[54ch] text-sm text-ink-muted">
              {t("celebration.subtitle", { points: receipt.pointsEarned })}
            </p>
          </header>

          <div className="mt-4 overflow-hidden rounded-card border border-line bg-[#f0ede4]">
            <WorldStage
              snapshot={snapshot}
              mode="celebration"
              focusBuildingId={focusId ?? null}
              className="h-52 w-full sm:h-64"
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <section className="rounded-card border border-line bg-paper/60 p-4">
              <h3 className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                {t("celebration.breakdown")}
              </h3>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                {breakdownRows.map((row) => (
                  <div key={row.key} className="flex items-center justify-between gap-3">
                    <dt className="text-ink-muted">{row.label}</dt>
                    <dd className="tnum font-medium text-ink">+{row.value}</dd>
                  </div>
                ))}
                <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-2">
                  <dt className="font-medium text-ink">{t("celebration.total")}</dt>
                  <dd className="tnum font-semibold text-accent">
                    +{receipt.pointsEarned}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="flex flex-col gap-4 rounded-card border border-line bg-paper/60 p-4">
              <div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">
                    {t("level", { level: snapshot.level })}
                  </span>
                  <span className="tnum text-xs text-ink-faint">
                    {snapshot.maxLevel
                      ? t("maxLevel")
                      : t("nextLevel", {
                          points: Math.max(0, snapshot.pointsForNextLevel - snapshot.pointsIntoLevel),
                          level: snapshot.level + 1,
                        })}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPct}
                  aria-label={t("level", { level: snapshot.level })}
                  className="mt-2 h-2 overflow-hidden rounded-pill bg-line/70"
                >
                  <div
                    className="h-full rounded-pill bg-accent transition-[width] duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {receipt.source === "daily" && snapshot.dailyStreakCurrent > 0 && (
                <p className="text-sm text-ink-muted">
                  {t("celebration.dailyStreakNow", { count: snapshot.dailyStreakCurrent })}
                </p>
              )}

              {receipt.newBuildingIds.length > 0 ? (
                <div>
                  <h3 className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                    {t("celebration.newBuildings")}
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {receipt.newBuildingIds.map((id) => (
                      <li
                        key={id}
                        className="rounded-pill border border-line bg-raised px-3 py-1 text-xs font-medium text-ink"
                      >
                        {t(`buildingList.${id}` as never)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : nextUnpowered ? (
                <p className="text-sm text-ink-muted">
                  {t("celebration.nextGoal", {
                    building: t(`buildingList.${nextUnpowered.id}` as never),
                  })}
                </p>
              ) : (
                <p className="text-sm text-ink-muted">{t("celebration.allPowered")}</p>
              )}

              {receipt.newAchievementCodes.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium uppercase tracking-wide text-ink-faint">
                    {t("celebration.newBadges")}
                  </h3>
                  <ul className="mt-2 flex flex-col gap-2">
                    {receipt.newAchievementCodes.map((code) => (
                      <li key={code} className="flex items-center gap-2 text-sm text-ink">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-pill"
                          style={{ backgroundColor: achievementColors.get(code) ?? "#c9a24a" }}
                        />
                        {t(`badgeList.${code}.name` as never)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          <footer className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              {t("celebration.backToPuzzle")}
            </Button>
            <Button href="/world" onClick={onClose}>
              {t("celebration.exploreWorld")}
            </Button>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function RealmFeedbackProvider({ children }: { children: ReactNode }) {
  const [receipt, setReceipt] = useState<WorldAwardReceipt | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    setReceipt(null);
  }, [pathname]);

  const showConquest = useCallback((next: WorldAwardReceipt) => {
    if (next.awarded) setReceipt(next);
  }, []);

  const close = useCallback(() => setReceipt(null), []);

  const value = useMemo(() => ({ showConquest }), [showConquest]);

  const active = receipt && receipt.awarded ? receipt : null;

  return (
    <RealmFeedbackContext.Provider value={value}>
      {children}
      {active && <ConquestDialog receipt={active} onClose={close} />}
    </RealmFeedbackContext.Provider>
  );
}

export function useRealmFeedback(): RealmFeedbackContextValue {
  return useContext(RealmFeedbackContext) ?? NOOP_CONTEXT;
}
