import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PricingTable } from "@/components/pricing/PricingTable";
import { JsonLd } from "@/components/content/JsonLd";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  return {
    title: t("pricingTitle"),
    description: t("pricingDescription"),
    alternates: {
      canonical: locale === "en" ? "/pricing" : `/${locale}/pricing`,
    },
  };
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "pricing" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "KakuroSolver Premium",
    description:
      "A digital subscription that unlocks the full step-by-step solver, larger grids, unlimited saved puzzles and an ad-free experience on kakurosolver.com.",
    category: "Software as a service",
    brand: { "@type": "Brand", name: "KakuroSolver" },
    offers: [
      {
        "@type": "Offer",
        price: "4.99",
        priceCurrency: "USD",
        name: "Monthly subscription",
        description: "Recurring monthly access to KakuroSolver Premium.",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        price: "39.00",
        priceCurrency: "USD",
        name: "Yearly subscription",
        description: "Recurring annual access to KakuroSolver Premium.",
        availability: "https://schema.org/InStock",
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <header className="mb-10 max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("title")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("subtitle")}</p>
        </header>
        <PricingTable />
      </div>
    </>
  );
}
