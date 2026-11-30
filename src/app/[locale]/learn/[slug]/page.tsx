import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { allArticles } from "@content/articles";
import { ArticleView, articleMetadata } from "@/components/content/ArticleView";
import { routing, type Locale } from "@/i18n/routing";

export function generateStaticParams() {
  return allArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const meta = articleMetadata(slug, locale);
  if (!meta) return {};

  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      languages: Object.fromEntries(
        routing.locales.map((code) => [
          code === "zh-CN" ? "zh-Hans" : code,
          `${code === "en" ? "" : `/${code}`}/learn/${slug}`,
        ]),
      ),
    },
  };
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
