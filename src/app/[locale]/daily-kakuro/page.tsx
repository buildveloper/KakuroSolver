import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DailyPuzzleLoader } from "@/components/daily/DailyPuzzleLoader";
import { JsonLd } from "@/components/content/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  return {
    title: t("dailyTitle"),
    description: t("dailyDescription"),
    alternates: {
      canonical: locale === "en" ? "/daily-kakuro" : `/${locale}/daily-kakuro`,
    },
  };
}

export default async function DailyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "daily" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("title"),
    description: t("subtitle"),
    url: absoluteUrl("/daily-kakuro", locale),
    inLanguage: locale,
  };

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <header className="mb-8 max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("title")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("subtitle")}</p>
        </header>
        <DailyPuzzleLoader />
      </div>
    </>
  );
}
