import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { alternatesFor, absoluteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sponsor" });
  return {
    title: { absolute: t("title") },
    description: t("subtitle"),
    alternates: alternatesFor("/sponsor", locale),
    openGraph: {
      type: "website",
      title: t("title"),
      description: t("subtitle"),
      url: absoluteUrl("/sponsor", locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function SponsorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: "sponsor" });
  const sponsorUrl = process.env.NEXT_PUBLIC_SPONSOR_URL;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
        {t("title")}
      </h1>
      <p className="mt-4 text-lg text-ink-muted">{t("subtitle")}</p>

      <div className="mt-8 flex flex-col gap-4">
        <p className="text-ink-muted">{t("body1")}</p>
        <p className="text-ink-muted">{t("body2")}</p>
      </div>

      <div className="mt-8 rounded-card border border-line bg-surface p-6">
        <h2 className="font-display text-lg font-semibold text-ink">{t("howTitle")}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm text-ink-muted">
          <li>{t("how1")}</li>
          <li>{t("how2")}</li>
          <li>{t("how3")}</li>
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {sponsorUrl ? (
          <a
            href={sponsorUrl}
            rel="sponsored noopener noreferrer"
            target="_blank"
            className="rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-surface transition-opacity hover:opacity-90"
          >
            {t("cta")}
          </a>
        ) : (
          <a
            href="mailto:kakurosolver@gmail.com"
            className="rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-surface transition-opacity hover:opacity-90"
          >
            {t("ctaEmail")}
          </a>
        )}
      </div>

      <p className="mt-8 text-sm text-ink-faint">{t("noPaywall")}</p>
    </div>
  );
}
