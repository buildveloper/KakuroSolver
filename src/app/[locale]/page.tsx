import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SolverHome, FeatureGrid } from "@/components/solver/SolverHome";
import { JsonLd } from "@/components/content/JsonLd";
import { AdSlot } from "@/components/monetization/AdSlot";
import { Faq } from "@/components/content/Faq";
import { Link } from "@/i18n/navigation";
import { alternatesFor, absoluteUrl, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  return {
    title: t("solverTitle"),
    description: t("solverDescription"),
    alternates: alternatesFor("/", locale),
    openGraph: {
      type: "website",
      title: t("solverTitle"),
      description: t("solverDescription"),
      url: absoluteUrl("/", locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const site = await getTranslations({ locale, namespace: "site" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${siteUrl()}/#app`,
    name: "Kakuro Solver",
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    url: siteUrl(locale),
    image: absoluteUrl("/og"),
    description: site("description"),
    inLanguage: locale,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    featureList: [
      "Kakuro grid solver",
      "Step-by-step solution explanations",
      "Combination tables for 2 to 9 cell runs",
      "Photo import with manual correction",
      "Daily Kakuro puzzle",
    ],
    publisher: { "@id": `${siteUrl()}/#organization` },
  };

  const faqItems = [
    { question: t("faq1Q"), answer: t("faq1A") },
    { question: t("faq2Q"), answer: t("faq2A") },
    { question: t("faq3Q"), answer: t("faq3A") },
  ];

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="max-w-[46rem]">
          <h1 className="font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-[1.08] tracking-tight text-ink">
            {t("h1")}
          </h1>
          <p className="mt-4 max-w-[52ch] text-lg text-ink-muted">{t("sub")}</p>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <SolverHome />
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <AdSlot slot="solver-below" />
      </div>
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <h2 className="font-display text-2xl font-semibold text-ink">{t("featuresTitle")}</h2>
        <div className="mt-6">
          <FeatureGrid />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <h2 className="font-display text-2xl font-semibold text-ink">{t("learningTitle")}</h2>
        <p className="mt-3 max-w-[52ch] text-ink-muted">{t("learningBody")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/how-to-solve-kakuro"
            className="rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface hover:opacity-90"
          >
            {t("primaryCta")}
          </Link>
          <Link
            href="/tools"
            className="rounded-control border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink"
          >
            {t("secondaryCta")}
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <Faq title={t("faqTitle")} items={faqItems} />
      </div>
      <p className="mx-auto max-w-6xl px-4 pt-8 text-sm text-ink-faint sm:px-6">
        <Link href="/sponsor" className="text-accent hover:underline">
          {t("adSupported")}
        </Link>
      </p>
    </>
  );
}
