import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PuzzleFromLink } from "@/components/solver/PuzzleFromLink";
import { decodeGrid } from "@/lib/kakuro/encode";
import type { Locale } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Shared Kakuro puzzle",
  robots: { index: false, follow: true },
};

export default async function SharedPuzzlePage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  setRequestLocale(locale as Locale);

  const grid = decodeGrid(code);
  if (!grid) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink">
        Shared Kakuro puzzle
      </h1>
      <PuzzleFromLink grid={grid} />
    </div>
  );
}
