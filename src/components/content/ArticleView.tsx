import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getRelated, getPillarFor, CLUSTER_KEYS } from "@content/articles";
import { getLocalizedArticle, getLocalizedArticles, translatedLocalesFor } from "@/lib/articles-i18n";
import { Markdown } from "@/components/content/Markdown";
import { JsonLd } from "@/components/content/JsonLd";
import { ArticleFooter } from "@/components/content/ArticleFooter";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CombinationCheatSheet } from "@/components/combinations/CombinationCheatSheet";
import { absoluteUrl, siteUrl, alternatesFor, canonicalArticlePath } from "@/lib/seo";

const CHEAT_SHEET_LENGTHS: Record<string, number> = {
  "four-cell-combinations": 4,
  "five-cell-combinations": 5,
};

export async function articleMetadata(slug: string, locale: string) {
  const article = await getLocalizedArticle(slug, locale);
  if (!article) return null;

  // An untranslated article is byte-identical to its English original. Serving
  // it indexable at /ja/learn/... is duplicate content, so it stays reachable
  // but out of the index until a translation exists. The same set of locales
  // feeds hreflang: advertising a noindex URL as an alternate is contradictory.
  const available = await translatedLocalesFor(slug);
  const translated = locale === "en" || available.includes(locale);
  const path = canonicalArticlePath[slug] ?? `/learn/${slug}`;

  return {
    title: article.titleTag,
    description: article.metaDescription,
    keywords: [article.primaryKeyword, ...article.secondary],
    alternates: alternatesFor(path, locale, available),
    ...(translated ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "article" as const,
      title: article.titleTag,
      description: article.metaDescription,
      url: absoluteUrl(path, locale),
    },
  };
}

export async function ArticleView({
  slug,
  locale,
}: {
  slug: string;
  locale: string;
}) {
  const article = await getLocalizedArticle(slug, locale);
  if (!article) return null;

  const t = await getTranslations({ locale, namespace: "articles" });
  const site = await getTranslations({ locale, namespace: "site" });
  const related = getRelated(slug);
  const pillar = getPillarFor(slug);

  // Linked titles are visible prose, so they need the same locale treatment as
  // the article itself.
  const localized = await getLocalizedArticles(locale);
  const titleOf = (target: string) => localized.find((item) => item.slug === target)?.title ?? "";
  const clusterLabel = t(CLUSTER_KEYS[article.cluster] ?? "clusterFundamentals");
  const path = canonicalArticlePath[slug] ?? `/learn/${slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    inLanguage: locale,
    mainEntityOfPage: absoluteUrl(path, locale),
    author: { "@type": "Organization", name: site("name") },
    publisher: { "@type": "Organization", name: site("name"), url: siteUrl() },
    keywords: [article.primaryKeyword, ...article.secondary].join(", "),
    articleSection: clusterLabel,
    // No per-article artwork is committed; /og always resolves.
    image: absoluteUrl("/og"),
  };

  const faqSchema =
    article.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }
      : null;

  // How-to style schema only where the article genuinely teaches a procedure
  // and the body contains numbered steps to describe.
  const howToSteps = extractSteps(article.body);
  const howToSchema =
    (article.cluster === "fundamentals" || article.cluster === "techniques") &&
    howToSteps.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: article.title,
          description: article.metaDescription,
          totalTime: `PT${article.minutes}M`,
          step: howToSteps.map((text, index) => ({
            "@type": "HowToStep",
            position: index + 1,
            text,
          })),
        }
      : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site("name"), item: siteUrl(locale) },
      { "@type": "ListItem", position: 2, name: t("indexTitle"), item: absoluteUrl("/learn", locale) },
      { "@type": "ListItem", position: 3, name: article.title },
    ],
  };

  return (
    <>
      <JsonLd
        data={[
          articleSchema,
          breadcrumbSchema,
          ...(faqSchema ? [faqSchema] : []),
          ...(howToSchema ? [howToSchema] : []),
        ]}
      />

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-faint">
            <li>
              <Link href="/" className="hover:text-ink">
                {site("name")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/learn" className="hover:text-ink">
                {t("indexTitle")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-muted">{clusterLabel}</li>
          </ol>
        </nav>

        <header className="mb-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-accent">
            {clusterLabel}
          </p>
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-ink">
            {article.title}
          </h1>
          <p className="mt-4 text-lg text-ink-muted">{article.description}</p>
          <p className="mt-4 text-sm text-ink-faint">
            {t("minRead", { minutes: article.minutes })}
            {pillar && (
              <>
                {" · "}
                <Link
                  href={canonicalArticlePath[pillar.slug] ?? `/learn/${pillar.slug}`}
                  className="text-accent hover:underline"
                >
                  {t("partOf", { title: titleOf(pillar.slug) || pillar.title })}
                </Link>
              </>
            )}
          </p>
        </header>

        <Markdown content={article.body} tipLabel={t("tip")} mistakeLabel={t("mistake")} />

        {CHEAT_SHEET_LENGTHS[slug] ? (
          <CombinationCheatSheet length={CHEAT_SHEET_LENGTHS[slug]} locale={locale} />
        ) : null}

        <AdSlot slot="article-mid" className="mt-10" />

        {article.internalLinks.length > 0 && (
          <nav aria-labelledby="related-reading" className="mt-12 border-t border-line pt-8">
            <h2
              id="related-reading"
              className="mb-3 font-display text-lg font-semibold text-ink"
            >
              {t("keepReading")}
            </h2>
            <ul className="flex flex-col gap-2">
              {article.internalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.9375rem] text-ink-muted underline-offset-2 hover:text-ink hover:underline"
                  >
                    {link.anchor}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {article.faq.length > 0 && (
          <section className="mt-12 border-t border-line pt-8">
            <h2 className="mb-6 font-display text-2xl font-semibold text-ink">
              {t("faq")}
            </h2>
            <dl className="flex flex-col gap-6">
              {article.faq.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold text-ink">{item.question}</dt>
                  <dd className="mt-2 text-ink-muted">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <ArticleFooter
          ctaTitle={t("ctaTitle")}
          ctaBody={t("ctaBody")}
          ctaButton={t("ctaButton")}
          relatedTitle={t("related")}
          related={related.map((item) => ({
            href: canonicalArticlePath[item.slug] ?? `/learn/${item.slug}`,
            title: titleOf(item.slug) || item.title,
          }))}
        />
      </article>
    </>
  );
}

/** Pull numbered teaching steps from the body for HowTo schema. */
function extractSteps(body: string): string[] {
  const steps: string[] = [];
  for (const match of body.matchAll(/^\d+\.\s+\*\*(.+?)\*\*/gm)) {
    const text = match[1].replace(/[.。]$/, "").trim();
    if (text.length > 12) steps.push(text);
    if (steps.length >= 8) break;
  }
  return steps;
}
