"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setConsent, useConsent, adsEnabled } from "@/lib/consent";

/**
 * EEA/UK consent prompt. AdSense cannot serve a personalised ad without an
 * explicit grant, so the ad script is not requested until this is answered.
 */
export function ConsentBanner() {
  const t = useTranslations("ads");
  const consent = useConsent();

  if (!adsEnabled() || consent !== "unknown") return null;

  return (
    <div
      role="dialog"
      aria-labelledby="ads-consent-title"
      aria-describedby="ads-consent-body"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface p-4 shadow-lg"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <div className="min-w-0 flex-1">
          <p id="ads-consent-title" className="text-sm font-semibold text-ink">
            {t("title")}
          </p>
          <p id="ads-consent-body" className="mt-1 text-sm text-ink-muted">
            {t.rich("body", {
              link: (chunks) => (
                <Link href="/privacy" className="text-accent hover:underline">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setConsent("denied")}
            className="rounded-control border border-line px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink"
          >
            {t("decline")}
          </button>
          <button
            type="button"
            onClick={() => setConsent("granted")}
            className="rounded-control bg-accent px-3 py-2 text-sm font-medium text-surface transition-opacity hover:opacity-90"
          >
            {t("accept")}
          </button>
        </div>
      </div>
    </div>
  );
}
