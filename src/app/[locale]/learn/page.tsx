import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { articlesByCluster, CLUSTER_KEYS } from "@content/articles";
import { getLocalizedArticles, isArticleTranslated } from "@/lib/articles-i18n";
import { alternatesFor, canonicalArticlePath, localizedPath } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "articles" });
  return {
    title: t("indexTitle"),
    description: t("indexSubtitle"),
    alternates: alternatesFor("/learn", locale),
  };
}

export default async function LearnIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "articles" });
  const grouped = articlesByCluster();

  // Replace each entry with its localized prose while keeping the English
  // grouping and ordering, so the index reads in the visitor's language.
  const localized = await getLocalizedArticles(locale);
  const bySlug = new Map(localized.map((article) => [article.slug, article]));
  const items = Object.fromEntries(
    Object.entries(grouped).map(([cluster, list]) => [
      cluster,
      list.map((article) => bySlug.get(article.slug) ?? article),
    ]),
  );

  // An untranslated article is served noindex at this locale, so linking to it
  // here would build a crawl path into an excluded page. Those links point at
  // the English URL instead, which serves the same prose and is indexable.
  const untranslated = new Set<string>();
  if (locale !== "en") {
    await Promise.all(
      localized.map(async (article) => {
        if (!(await isArticleTranslated(article.slug, locale))) untranslated.add(article.slug);
      }),
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <header className="mb-12 max-w-[46rem]">
        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
          {t("indexTitle")}
        </h1>
        <p className="mt-3 text-lg text-ink-muted">{t("indexSubtitle")}</p>
      </header>

      <div className="flex flex-col gap-12">
        {Object.entries(items).map(([cluster, list]) => (
          <section key={cluster}>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">
              {CLUSTER_KEYS[cluster] ? t(CLUSTER_KEYS[cluster]) : cluster}
            </h2>
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {list.map((article) => (
                <li key={article.slug}>
                  <Link
                    href={localizedPath(
                      canonicalArticlePath[article.slug] ?? `/learn/${article.slug}`,
                      untranslated.has(article.slug) ? "en" : locale,
                    )}
                    className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                  >
                    <div>
                      <h3 className="text-[0.9375rem] font-medium text-ink group-hover:text-accent">
                        {article.title}
                      </h3>
                      <p className="mt-1 max-w-[62ch] text-sm text-ink-muted">
                        {article.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs tnum text-ink-faint">
                      {t("minRead", { minutes: article.minutes })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
