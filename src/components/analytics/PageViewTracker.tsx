"use client";

import { useEffect } from "react";
import { useMutation } from "convex/react";
import { usePathname } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

const BOT_UA =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headless/i;

const SESSION_PREFIX = "kks:pv:";

/**
 * First-party page-view beacon.
 *
 * Counts once per path per session so a refresh does not inflate the number,
 * and skips automation outright. No cookie, no IP, no user agent is stored —
 * only the path and the locale, which is all a buyer needs to see reach.
 */
export function PageViewTracker({ locale }: { locale: string }) {
  const pathname = usePathname();
  const pageView = useMutation(api.tracking.pageView);

  useEffect(() => {
    if (!pathname) return;
    if (typeof navigator === "undefined") return;
    if (navigator.webdriver) return;
    if (BOT_UA.test(navigator.userAgent)) return;

    const key = `${SESSION_PREFIX}${pathname}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Private mode: count the view rather than losing it entirely.
    }

    pageView({ path: pathname, locale }).catch(() => {
      // Fire and forget. A dropped view must never surface to the visitor.
    });
  }, [pathname, locale, pageView]);

  return null;
}
