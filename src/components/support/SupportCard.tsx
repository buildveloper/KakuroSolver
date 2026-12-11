"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSupport } from "@/components/support/SupportProvider";
import { SupportLink } from "@/components/support/SupportLink";

/**
 * Small, non-modal card. It is rendered in flow after value has been delivered,
 * so it cannot cover the grid, the clue panel or the result. No focus stealing:
 * the close button is reachable with Tab and Escape dismisses the card.
 */
export function SupportCard() {
  const t = useTranslations("support");
  const { visible, dismissSupport } = useSupport();

  useEffect(() => {
    if (!visible) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismissSupport();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, dismissSupport]);

  if (!visible) return null;

  return (
    <section
      role="region"
      aria-label={t("region")}
      aria-live="polite"
      className="support-card relative w-full max-w-[320px] rounded-card border border-line bg-surface p-1.5 shadow-sm sm:p-3"
    >
      <button
        type="button"
        onClick={dismissSupport}
        aria-label={t("dismiss")}
        className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-control text-base leading-none text-ink-faint transition-colors hover:text-ink"
      >
        ×
      </button>

      <p className="pe-8 text-xs font-semibold text-ink sm:hidden">{t("cardShort")}</p>
      <p className="hidden pe-8 text-sm font-semibold text-ink sm:block">{t("cardTitle")}</p>
      <p className="mt-1 hidden text-xs text-ink-muted sm:block">{t("cardBody")}</p>

      <div className="mt-1 flex items-center gap-2 sm:mt-2">
        <SupportLink
          placement="card"
          className="inline-flex h-7 items-center rounded-control bg-accent px-2.5 text-xs font-medium text-surface transition-colors hover:bg-accent-hover sm:h-8 sm:px-3"
        >
          {t("cta")}
        </SupportLink>
        <button
          type="button"
          onClick={dismissSupport}
          className="h-7 rounded-control border border-line px-2.5 text-xs font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink sm:h-8 sm:px-3"
        >
          {t("notNow")}
        </button>
      </div>
    </section>
  );
}
