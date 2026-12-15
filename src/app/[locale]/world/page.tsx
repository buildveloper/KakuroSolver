import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/content/JsonLd";
import { Faq } from "@/components/content/Faq";
import { WorldPageClient } from "@/components/world/WorldPageClient";
import { DISTRICTS } from "@/lib/gamification/catalog";
import { absoluteUrl, alternatesFor, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "world" });
  const title = t("seoTitle");
  const description = t("seoDescription");

  return {
    title,
    description,
    alternates: alternatesFor("/world", locale),
    openGraph: {
      type: "website",
      title,
      description,
      url: absoluteUrl("/world", locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl("/og")],
    },
  };
}

export default async function WorldPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "world" });
  const site = await getTranslations({ locale, namespace: "site" });
  const url = absoluteUrl("/world", locale);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#page`,
    url,
    name: t("seoTitle"),
    description: t("seoDescription"),
    inLanguage: locale,
    isPartOf: { "@id": `${siteUrl()}/#website` },
    publisher: { "@id": `${siteUrl()}/#organization` },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: site("name"),
        item: absoluteUrl("/", locale),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("h1"),
        item: url,
      },
    ],
  };

  const faqItems = [
    { question: t("faq1Q"), answer: t("faq1A") },
    { question: t("faq2Q"), answer: t("faq2A") },
    { question: t("faq3Q"), answer: t("faq3A") },
    { question: t("faq4Q"), answer: t("faq4A") },
  ];

  return (
    <>
      <JsonLd data={[pageSchema, breadcrumbSchema]} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="max-w-[48rem]">
          <p className="text-xs font-medium uppercase tracking-wide text-accent">
            {t("eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("h1")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("subtitle")}</p>
        </header>

        <div className="mt-8">
          <WorldPageClient />
        </div>

        <section className="mt-14 grid gap-8 border-t border-line pt-10 lg:grid-cols-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              {t("howTitle")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
              {t("howBody")}
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              {t("districtsTitle")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
              {t("districtsBody")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {DISTRICTS.map((district) => (
                <li
                  key={district}
                  className="rounded-pill border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-muted"
                >
                  {t(`districtList.${district}` as never)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              {t("badgesWorldTitle")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
              {t("badgesWorldBody")}
            </p>
          </div>
        </section>

        <Faq title={t("faqTitle")} items={faqItems} className="mt-14 border-t border-line pt-10" />
      </div>
    </>
  );
}
