"use client";

import { useSyncExternalStore } from "react";

/**
 * Advertising consent, stored client-side only.
 *
 * AdSense requires a consent signal before any ad script loads for visitors in
 * the EEA and UK. There is no server component: the choice never leaves the
 * browser, and no ad request is made until it is "granted".
 */
export type Consent = "unknown" | "granted" | "denied";

const KEY = "kks:ads-consent";
const listeners = new Set<() => void>();

let cached: Consent | null = null;

function read(): Consent {
  if (typeof window === "undefined") return "unknown";
  if (cached) return cached;
  try {
    const stored = window.localStorage.getItem(KEY);
    cached = stored === "granted" || stored === "denied" ? stored : "unknown";
  } catch {
    cached = "unknown";
  }
  return cached;
}

export function setConsent(next: Consent) {
  cached = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // Private mode: the choice still applies for this tab.
  }
  for (const listener of listeners) listener();
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useConsent(): Consent {
  return useSyncExternalStore(subscribeConsent, read, () => "unknown" as Consent);
}

export function adsEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
}
