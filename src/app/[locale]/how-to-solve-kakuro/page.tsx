import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/content/ArticleView";
import { getLocalizedArticle } from "@/lib/articles-i18n";
import { pillarAlternates } from "@/lib/pillar-seo";
import type { Locale } from "@/i18n/routing";

const SLUG = "how-to-solve-kakuro";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const article = await getLocalizedArticle(SLUG, locale);
  if (!article) return {};

  const seo = await getTranslations({ locale, namespace: "seo" });
  const { alternates, translated } = await pillarAlternates(SLUG, locale);

  return {
    title: seo("howToTitle"),
    description: seo("howToDescription"),
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates,
    ...(translated ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "article",
      title: seo("howToTitle"),
      description: seo("howToDescription"),
    },
  };
}

export default async function HowToSolvePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  if (!(await getLocalizedArticle(SLUG, locale))) notFound();
  return <ArticleView slug={SLUG} locale={locale} />;
}
