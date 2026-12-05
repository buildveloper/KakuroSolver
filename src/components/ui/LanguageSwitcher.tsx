"use client";

import { useTransition } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, localeLabels, type Locale } from "@/i18n/routing";

export function LanguageSwitcher({ currentLocale }: { currentLocale: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const t = useTranslations("nav");
  const [pending, startTransition] = useTransition();

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as Locale;
    // This cookie outranks geo and Accept-Language in src/proxy.ts, so an
    // explicit choice survives every later visit.
    try {
      document.cookie = `KKS_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Cookies unavailable; the navigation below still works for this visit.
    }
    try {
      window.localStorage.setItem("kks:locale-hint-dismissed", "1");
    } catch {
      // Storage unavailable; the switch below still works.
    }
    startTransition(() => {
      const query = Object.fromEntries(
        Object.entries(params).filter(([key]) => key !== "locale"),
      );
      router.replace(
        // @ts-expect-error next-intl pathnames are dynamic here
        { pathname, params: query },
        { locale: next },
      );
    });
  }

  return (
    <label className="relative flex items-center">
      <span className="sr-only">{t("language")}</span>
      <select
        value={currentLocale}
        onChange={onChange}
        disabled={pending}
        className="h-9 cursor-pointer appearance-none rounded-control border border-line bg-surface ps-3 pe-8 text-sm text-ink-muted transition-colors hover:border-line-strong focus:border-accent focus:outline-none"
        aria-label={t("language")}
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {localeLabels[code]}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute end-2.5 text-ink-faint"
        width="10"
        height="6"
        viewBox="0 0 10 6"
        aria-hidden="true"
      >
        <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </svg>
    </label>
  );
}
