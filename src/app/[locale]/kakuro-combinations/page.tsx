import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/content/ArticleView";
import { CombinationExplorer } from "@/components/combinations/CombinationExplorer";
import { JsonLd } from "@/components/content/JsonLd";
import { getArticle } from "@content/articles";
import type { Locale } from "@/i18n/routing";

const SLUG = "kakuro-combinations";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const article = getArticle(SLUG);
  if (!article) return {};
  return {
    title: "Kakuro Combinations Chart — 2 to 9 cell totals",
    description: article.metaDescription,
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates: {
      canonical: locale === "en" ? `/${SLUG}` : `/${locale}/${SLUG}`,
    },
  };
}

export default async function CombinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const article = getArticle(SLUG);
  if (!article) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Kakuro combinations by run length and total",
    description: article.metaDescription,
    numberOfItems: 8,
    itemListElement: [2, 3, 4, 5, 6, 7, 8, 9].map((length, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `Kakuro ${length}-cell combinations`,
      description: `Every valid digit combination for a run of ${length} cells.`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
        <header className="mb-8 max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            Kakuro combinations
          </h1>
          <p className="mt-3 text-lg text-ink-muted">
            Every possible digit set for each run length and total. Pick a length, then a
            sum to see the combinations, the count, and which digits are ruled out.
          </p>
        </header>
        <CombinationExplorer />
      </div>
      <ArticleView slug={SLUG} locale={locale} />
    </>
  );
}
