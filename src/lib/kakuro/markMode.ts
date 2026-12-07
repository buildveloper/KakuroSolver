"use client";

import { useSyncExternalStore } from "react";

/**
 * Where the visitor prefers to see pencil marks. Kept in memory for the tab
 * session only: no cookie, no storage, and it resets on a full reload.
 */
export type MarkMode = "grid" | "list";

let current: MarkMode = "grid";
const listeners = new Set<() => void>();

export function setMarkMode(mode: MarkMode) {
  if (current === mode) return;
  current = mode;
  for (const listener of listeners) listener();
}

export function getMarkMode(): MarkMode {
  return current;
}

export function subscribeMarkMode(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMarkMode(): MarkMode {
  return useSyncExternalStore(subscribeMarkMode, getMarkMode, () => "grid" as MarkMode);
}
