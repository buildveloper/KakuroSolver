import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PracticeBoard } from "@/components/practice/PracticeBoard";
import { Faq } from "@/components/content/Faq";
import { JsonLd } from "@/components/content/JsonLd";
import { alternatesFor, absoluteUrl, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "practice" });
  return {
    title: t("seoTitle"),
    description: t("seoDescription"),
    alternates: alternatesFor("/practice", locale),
    openGraph: {
      type: "website",
      title: t("seoTitle"),
      description: t("seoDescription"),
      url: absoluteUrl("/practice", locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function PracticePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "practice" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl("/practice", locale)}#page`,
    name: t("seoTitle"),
    description: t("seoDescription"),
    inLanguage: locale,
    isPartOf: { "@id": `${siteUrl()}/#website` },
  };

  const faqItems = [
    { question: t("faq1Q"), answer: t("faq1A") },
    { question: t("faq2Q"), answer: t("faq2A") },
    { question: t("faq3Q"), answer: t("faq3A") },
  ];

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="mb-8 max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("title")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("subtitle")}</p>
        </header>

        <PracticeBoard />

        <Faq title={t("faqTitle")} items={faqItems} className="mt-14" />
      </div>
    </>
  );
}
