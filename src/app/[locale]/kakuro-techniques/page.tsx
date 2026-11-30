import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/content/ArticleView";
import { getArticle } from "@content/articles";
import type { Locale } from "@/i18n/routing";

const SLUG = "kakuro-techniques";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const article = getArticle(SLUG);
  if (!article) return {};
  return {
    title: "Kakuro Techniques — from naked singles to contradiction chains",
    description: article.metaDescription,
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates: {
      canonical: locale === "en" ? `/${SLUG}` : `/${locale}/${SLUG}`,
    },
  };
}

export default async function TechniquesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  if (!getArticle(SLUG)) notFound();
  return <ArticleView slug={SLUG} locale={locale} />;
}
