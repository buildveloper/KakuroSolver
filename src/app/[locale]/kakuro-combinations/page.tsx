import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/content/ArticleView";
import { CombinationExplorer } from "@/components/combinations/CombinationExplorer";
import { JsonLd } from "@/components/content/JsonLd";
import { getLocalizedArticle } from "@/lib/articles-i18n";
import { alternatesFor } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

const SLUG = "kakuro-combinations";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const article = await getLocalizedArticle(SLUG, locale);
  if (!article) return {};

  const seo = await getTranslations({ locale, namespace: "seo" });
  const t = await getTranslations({ locale, namespace: "articles" });

  return {
    title: seo("combinationsTitle"),
    description: seo("combinationsDescription"),
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates: alternatesFor(`/${SLUG}`, locale),
    openGraph: {
      type: "article",
      title: seo("combinationsTitle"),
      description: seo("combinationsDescription"),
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
  const article = await getLocalizedArticle(SLUG, locale);
  if (!article) notFound();

  const t = await getTranslations({ locale, namespace: "articles" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("combinationsListName"),
    description: article.metaDescription,
    numberOfItems: 8,
    itemListElement: [2, 3, 4, 5, 6, 7, 8, 9].map((length, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: t("combinationsItemName", { length }),
      description: t("combinationsItemDescription", { length }),
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
        <header className="mb-8 max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("combinationsTitle")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("combinationsSubtitle")}</p>
        </header>
        <CombinationExplorer />
      </div>
      <ArticleView slug={SLUG} locale={locale} />
    </>
  );
}
