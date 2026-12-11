"use client";

import { useTranslations } from "next-intl";
import { SupportLink } from "@/components/support/SupportLink";

/**
 * Sits in the page gutter at xl and above. The 72rem content column leaves at
 * least 64px each side at 1280px, so a slim tab cannot overlap the solver.
 */
export function SupportSideTab() {
  const t = useTranslations("support");

  return (
    <SupportLink
      placement="tab"
      ariaLabel={t("region")}
      className="fixed right-2 top-1/2 z-30 hidden -translate-y-1/2 items-center justify-center rounded-card border border-line bg-surface px-1.5 py-2 text-xs font-medium text-ink-muted shadow-sm transition-colors hover:text-ink xl:flex [writing-mode:vertical-rl]"
    >
      {t("cta")}
    </SupportLink>
  );
}
