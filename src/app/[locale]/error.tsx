"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");
  const common = useTranslations("common");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-4 py-24 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        {t("genericTitle")}
      </h1>
      <p className="mt-3 text-ink-muted">{t("genericBody")}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface transition-opacity hover:opacity-90"
      >
        {common("retry")}
      </button>
    </div>
  );
}
