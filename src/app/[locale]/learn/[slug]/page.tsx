import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allArticles } from "@content/articles";
import { ArticleView, articleMetadata } from "@/components/content/ArticleView";
import type { Locale } from "@/i18n/routing";

export function generateStaticParams() {
  return allArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const meta = await articleMetadata(slug, locale);
  if (!meta) return {};

  // `articleMetadata` already returns hreflang + an index/robots flag, so it is
  // used as-is rather than being rebuilt here.
  return meta;
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);

  if (!allArticles.some((article) => article.slug === slug)) notFound();

  return <ArticleView slug={slug} locale={locale} />;
}
