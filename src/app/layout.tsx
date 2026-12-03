import type { Metadata } from "next";
import "./globals.css";

/**
 * Passthrough shell. Every rendered page lives under `app/[locale]`, which owns
 * `<html>`, the fonts and the localized metadata. This file only needs to exist
 * because `robots.ts` and `sitemap.ts` sit outside the locale segment.
 */
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kakurosolver.com",
  ),
  title: {
    default: "Kakuro Solver — solve any grid with step-by-step explanations",
    template: "%s | Kakuro Solver",
  },
  description:
    "Free Kakuro solver with step-by-step explanations, combination tables, photo import, and daily puzzles.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
