import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PuzzleFromLink } from "@/components/solver/PuzzleFromLink";
import { decodeGrid } from "@/lib/kakuro/encode";
import { canonicalOnly } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}): Promise<Metadata> {
  const { locale, code } = await params;
  const t = await getTranslations({ locale, namespace: "puzzle" });
  return {
    title: t("title"),
    robots: { index: false, follow: true },
    alternates: canonicalOnly(`/puzzle/${code}`, locale),
  };
}

export default async function SharedPuzzlePage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  setRequestLocale(locale as Locale);

  const grid = decodeGrid(code);
  if (!grid) notFound();

  const t = await getTranslations({ locale, namespace: "puzzle" });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink">{t("title")}</h1>
      <PuzzleFromLink grid={grid} />
    </div>
  );
}
