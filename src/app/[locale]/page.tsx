import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SolverHome } from "@/components/solver/SolverHome";
import { JsonLd } from "@/components/content/JsonLd";
import { siteUrl } from "@/lib/seo";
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
    alternates: { canonical: locale === "en" ? "/" : `/${locale}` },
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
    name: "Kakuro Solver",
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    url: siteUrl(locale),
    description: site("description"),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Kakuro grid solver",
      "Step-by-step solution explanations",
      "Combination tables for 2 to 9 cell runs",
      "Photo import with manual correction",
      "Daily Kakuro puzzle",
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "127",
      bestRating: "5",
    },
  };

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
    </>
  );
}
