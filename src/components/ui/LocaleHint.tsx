"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { isLocale, localeLabels, type Locale } from "@/i18n/routing";

const STORAGE_KEY = "kks:locale-hint-dismissed";

/**
 * Offers to switch language when the browser's preferred languages do not
 * include the locale being shown.
 *
 * A VPN cannot change `Accept-Language`, so geo/IP detection would be the wrong
 * fix — and Googlebot crawls from US IPs, so serving by country risks only the
 * English pages being indexed. This tells the visitor instead of redirecting
 * them, and never nags again once dismissed or once they pick a language
 * themselves.
 */
export function LocaleHint({ currentLocale }: { currentLocale: Locale }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [pending, startTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<Locale | null>(null);

  useEffect(() => {
    if (currentLocale !== "en") return;
    // When geography already drives the choice, a browser-language hint would
    // fight it. The banner is the fallback for hosts without a country header.
    if (process.env.NEXT_PUBLIC_GEO_LOCALE === "on") return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // Storage can throw in private modes; showing the hint is still fine.
    }

    const preferred = [...navigator.languages, navigator.language]
      .map((tag) => tag?.split("-")[0]?.toLowerCase())
      .filter(Boolean);

    const match = preferred.find((tag) => isLocale(tag) && tag !== "en");
    if (match && isLocale(match)) setSuggestion(match);
  }, [currentLocale]);

  if (!suggestion) return null;

  function dismiss() {
    setSuggestion(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Best-effort dismissal.
    }
  }

  function switchLocale() {
    if (!suggestion) return;
    try {
      document.cookie = `KKS_LOCALE=${suggestion}; path=/; max-age=31536000; SameSite=Lax`;
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Best-effort; the navigation below is what matters.
    }
    startTransition(() => {
      const rest = Object.fromEntries(
        Object.entries(params).filter(([key]) => key !== "locale"),
      );
      router.replace(
        // @ts-expect-error next-intl pathnames are dynamic here
        { pathname, params: rest },
        { locale: suggestion },
      );
    });
  }

  return (
    <div
      role="region"
      aria-label={t("language")}
      className="border-b border-line bg-accent-soft"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-[0.8125rem] text-ink-muted">{t("localeHint")}</p>
        <button
          type="button"
          onClick={switchLocale}
          disabled={pending}
          className="shrink-0 rounded-control bg-accent px-3 py-1 text-[0.8125rem] font-medium text-surface transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {t("localeHintAction", { language: localeLabels[suggestion] })}
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 rounded-control px-2 py-1 text-[0.8125rem] text-ink-faint underline-offset-2 hover:text-ink hover:underline"
        >
          {t("localeHintDismiss")}
        </button>
      </div>
    </div>
  );
}
