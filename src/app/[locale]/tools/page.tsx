import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/content/JsonLd";
import { Faq } from "@/components/content/Faq";
import { AdSlot } from "@/components/monetization/AdSlot";
import { alternatesFor, absoluteUrl, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

const CARDS = [
  { href: "/", key: "solver" },
  { href: "/daily-kakuro", key: "daily" },
  { href: "/practice", key: "practice" },
  { href: "/world", key: "world" },
  { href: "/kakuro-combinations", key: "combinations" },
  { href: "/kakuro-techniques", key: "techniques" },
  { href: "/how-to-solve-kakuro", key: "howTo" },
  { href: "/learn", key: "learn" },
  { href: "/leaderboards", key: "leaderboards" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tools" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: alternatesFor("/tools", locale),
    openGraph: {
      type: "website",
      title: t("title"),
      description: t("subtitle"),
      url: absoluteUrl("/tools", locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function ToolsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "tools" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("title"),
    description: t("subtitle"),
    numberOfItems: CARDS.length,
    itemListElement: CARDS.map((card, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: t(`card_${card.key}_title` as never),
      url: `${siteUrl()}/${locale === "en" ? "" : `${locale}/`}${card.href === "/" ? "" : card.href.slice(1)}`,
    })),
  };

  const faqItems = [
    { question: t("faq1Q"), answer: t("faq1A") },
    { question: t("faq2Q"), answer: t("faq2A") },
  ];

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="max-w-[46rem]">
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
            {t("title")}
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t("subtitle")}</p>
        </header>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((card) => (
            <li key={card.href}>
              <Link
                href={card.href}
                className="flex h-full flex-col rounded-card border border-line bg-surface p-5 transition-colors hover:border-line-strong"
              >
                <h2 className="font-display text-base font-semibold text-ink">
                  {t(`card_${card.key}_title` as never)}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  {t(`card_${card.key}_body` as never)}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <AdSlot slot="tools-below" className="mt-12" />

        <Faq title={t("faqTitle")} items={faqItems} className="mt-12" />
      </div>
    </>
  );
}
