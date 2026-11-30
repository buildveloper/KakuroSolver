"use client";

import { useTranslations } from "next-intl";

/**
 * Reserved-space ad container. Height is fixed so inserting an ad never causes
 * layout shift, and premium users see nothing at all.
 */
export function AdSlot({
  slot,
  className = "",
}: {
  slot: "solver-below" | "article-mid" | "article-footer";
  className?: string;
}) {
  const t = useTranslations("monetization");
  const enabled = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";

  const heights: Record<typeof slot, string> = {
    "solver-below": "min-h-[90px]",
    "article-mid": "min-h-[250px]",
    "article-footer": "min-h-[250px]",
  };

  if (!enabled) return null;

  return (
    <aside
      aria-label={t("adLabel")}
      data-ad-slot={slot}
      className={`flex items-center justify-center rounded-card border border-line/60 bg-surface/50 ${heights[slot]} ${className}`}
    >
      <span className="text-xs text-ink-faint">{t("adLabel")}</span>
    </aside>
  );
}
