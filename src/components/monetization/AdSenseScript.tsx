"use client";

import Script from "next/script";
import { useConsent, adsEnabled } from "@/lib/consent";

/**
 * Loads AdSense exactly once, and only after the visitor has agreed. The client
 * id is the same value as NEXT_PUBLIC_ADSENSE_CLIENT; it is public by design.
 */
export function AdSenseScript() {
  const consent = useConsent();
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  if (!adsEnabled() || consent !== "granted") return null;

  return (
    <Script
      id="adsbygoogle-init"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
    />
  );
}
