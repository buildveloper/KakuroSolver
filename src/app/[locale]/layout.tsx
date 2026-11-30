import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { directionOf, routing, isLocale, type Locale } from "@/i18n/routing";
import { fontClassNames } from "@/lib/fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ForSaleBanner } from "@/components/layout/ForSaleBanner";
import { JsonLd } from "@/components/content/JsonLd";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f2ea",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "site" });

  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: t("tagline"),
      template: "%s | Kakuro Solver",
    },
    description: t("description"),
    applicationName: "Kakuro Solver",
    authors: [{ name: "kakurosolver.com" }],
    keywords: [
      "kakuro solver",
      "kakuro",
      "kakuro combinations",
      "how to solve kakuro",
      "kakuro helper",
      "kakuro puzzle solver",
    ],
    openGraph: {
      type: "website",
      siteName: "Kakuro Solver",
      title: t("tagline"),
      description: t("description"),
      locale,
    },
    twitter: { card: "summary_large_image" },
    alternates: {
      canonical: locale === routing.defaultLocale ? "/" : `/${locale}`,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l === "zh-CN" ? "zh-Hans" : l, l === routing.defaultLocale ? "/" : `/${l}`]),
      ),
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();

  const locale = raw as Locale;
  setRequestLocale(locale);

  const dir = directionOf(locale);
  const t = await getTranslations({ locale, namespace: "site" });

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Kakuro Solver",
    url: siteUrl(locale),
    description: t("description"),
    inLanguage: locale,
  };

  return (
    <html lang={locale} dir={dir} className={fontClassNames}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-surface"
        >
          Skip to content
        </a>
        <NextIntlClientProvider>
          <ConvexClientProvider>
            <JsonLd data={websiteSchema} />
            <SiteHeader locale={locale} />
            <main id="main" className="min-h-[60vh] pb-12">
              {children}
            </main>
            <SiteFooter locale={locale} />
            <ForSaleBanner />
          </ConvexClientProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
