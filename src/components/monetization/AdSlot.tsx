"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useConsent, adsEnabled } from "@/lib/consent";

type Slot = "solver-below" | "article-mid" | "article-footer" | "tools-below" | "practice-below";

/**
 * Reserved-space ad container. The height is fixed per slot so inserting an ad
 * never causes layout shift, and nothing is rendered until consent is granted.
 */
export function AdSlot({ slot, className = "" }: { slot: Slot; className?: string }) {
  const t = useTranslations("monetization");
  const consent = useConsent();
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);

  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const slotId = {
    "solver-below": process.env.NEXT_PUBLIC_ADSENSE_SLOT_SOLVER,
    "article-mid": process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE,
    "article-footer": process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER,
    "tools-below": process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE,
    "practice-below": process.env.NEXT_PUBLIC_ADSENSE_SLOT_SOLVER,
  }[slot];

  const heights: Record<Slot, string> = {
    "solver-below": "min-h-[90px]",
    "article-mid": "min-h-[250px]",
    "article-footer": "min-h-[250px]",
    "tools-below": "min-h-[250px]",
    "practice-below": "min-h-[90px]",
  };

  useEffect(() => {
    if (consent !== "granted" || pushed.current) return;
    const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle;
    if (!adsbygoogle) return;
    pushed.current = true;
    (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle.push({});
  }, [consent]);

  if (!adsEnabled() || consent !== "granted" || !client || !slotId) return null;

  return (
    <aside aria-label={t("adLabel")} className={`${heights[slot]} ${className}`}>
      <ins
        ref={insRef}
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
