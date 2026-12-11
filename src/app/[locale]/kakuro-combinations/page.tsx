import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/content/ArticleView";
import { CombinationExplorer } from "@/components/combinations/CombinationExplorer";
import { JsonLd } from "@/components/content/JsonLd";
import { Link } from "@/i18n/navigation";
import { getLocalizedArticle } from "@/lib/articles-i18n";
import { pillarAlternates } from "@/lib/pillar-seo";
import { siteUrl } from "@/lib/seo";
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
  const { alternates, translated } = await pillarAlternates(SLUG, locale);

  return {
    title: seo("combinationsTitle"),
    description: seo("combinationsDescription"),
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates,
    ...(translated ? {} : { robots: { index: false, follow: true } }),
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
  const page = await getTranslations({ locale, namespace: "combinationsPage" });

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
      url: `${siteUrl(locale)}/kakuro-combinations/${length}`,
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

        <nav aria-label={page("otherLengths")} className="mb-10">
          <h2 className="text-sm font-semibold text-ink">{page("byLengthHeading")}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[2, 3, 4, 5, 6, 7, 8, 9].map((length) => (
              <li key={length}>
                <Link
                  href={`/kakuro-combinations/${length}`}
                  className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  {page("lengthChip", { length })}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <CombinationExplorer />
      </div>
      <ArticleView slug={SLUG} locale={locale} />
    </>
  );
}
