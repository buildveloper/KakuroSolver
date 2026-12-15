import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { directionOf, routing, isLocale, type Locale } from "@/i18n/routing";
import { fontClassNames } from "@/lib/fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LocaleHint } from "@/components/ui/LocaleHint";
import { JsonLd } from "@/components/content/JsonLd";
import { AdSenseScript } from "@/components/monetization/AdSenseScript";
import { ConsentBanner } from "@/components/monetization/ConsentBanner";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { SupportProvider } from "@/components/support/SupportProvider";
import { SupportSideTab } from "@/components/support/SupportSideTab";
import { RealmFeedbackProvider } from "@/components/world/RealmFeedbackProvider";
import { siteUrl, absoluteUrl, alternatesFor } from "@/lib/seo";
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
    alternates: alternatesFor("/", locale),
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
  const nav = await getTranslations({ locale, namespace: "nav" });

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: "Kakuro Solver",
    url: siteUrl(locale),
    description: t("description"),
    inLanguage: locale,
    publisher: { "@id": `${siteUrl()}/#organization` },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl()}/#organization`,
    name: "Kakuro Solver",
    url: siteUrl(),
    logo: absoluteUrl("/og"),
    description: t("description"),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "kakurosolver@gmail.com",
        availableLanguage: ["English"],
      },
    ],
  };

  return (
    <html lang={locale} dir={dir} className={fontClassNames}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-surface"
        >
          {nav("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <ConvexClientProvider>
            <RealmFeedbackProvider>
            <SupportProvider locale={locale}>
              <JsonLd data={[websiteSchema, organizationSchema]} />
              <PageViewTracker locale={locale} />
              <AdSenseScript />
              <LocaleHint currentLocale={locale} />
              <SiteHeader locale={locale} />
              <main id="main" className="min-h-[60vh] pb-12">
                {children}
              </main>
              <SiteFooter locale={locale} />
              <SupportSideTab />
              <ConsentBanner />
            </SupportProvider>
            </RealmFeedbackProvider>
          </ConvexClientProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
