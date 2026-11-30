"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "kks:forsale-dismissed";
const CONTACT_EMAIL = "kakurosolver@gmail.com";

/**
 * Slim, dismissible acquisition notice. Rendered as a bottom bar so it never
 * pushes the solver grid down on first paint, and hidden immediately for
 * anyone who has already closed it.
 */
export function ForSaleBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // Storage can throw in private modes; showing the banner is still fine.
    }
    setVisible(true);
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Dismissal is best-effort if storage is unavailable.
    }
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Sale notice"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:gap-4 sm:px-6">
        <p className="min-w-0 flex-1 text-[0.8125rem] leading-snug text-ink-muted">
          <span className="font-medium text-ink">This platform is for sale.</span>{" "}
          <span className="hidden sm:inline">
            Interested in kakurosolver.com?{" "}
          </span>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("kakurosolver.com enquiry")}`}
            className="whitespace-nowrap text-accent underline-offset-2 hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss sale notice"
          className="shrink-0 rounded-control p-1.5 text-ink-faint transition-colors hover:bg-accent-soft hover:text-ink"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path
              d="M3 3l8 8M11 3l-8 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
