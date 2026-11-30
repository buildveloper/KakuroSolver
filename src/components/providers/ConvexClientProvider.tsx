"use client";

import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { useState, type ReactNode } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

let cached: ConvexReactClient | null = null;

function getClient(): ConvexReactClient | null {
  if (!convexUrl) return null;
  if (!cached) cached = new ConvexReactClient(convexUrl);
  return cached;
}

/**
 * The solver works without Convex. When NEXT_PUBLIC_CONVEX_URL is unset the
 * app runs purely local rather than crashing, which keeps the core tool usable
 * in any environment.
 */
export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const [client] = useState(getClient);

  if (!client) return <>{children}</>;

  return <ConvexAuthProvider client={client}>{children}</ConvexAuthProvider>;
}

export function hasConvex(): boolean {
  return Boolean(convexUrl);
}
