import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { alternatesFor } from "@/lib/seo";

const CONTACT_EMAIL = "kakurosolver@gmail.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return {
    title: t("title"),
    alternates: alternatesFor("/contact", locale),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale, namespace: "contact" });
  const subject = encodeURIComponent("kakurosolver.com enquiry");

  const strong = (chunks: ReactNode) => <strong>{chunks}</strong>;
  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
        {t("h1")}
      </h1>

      <div className="prose-content mt-8">
        <p>{t("intro")}</p>

        <p className="mt-6">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}
            className="text-lg font-medium text-accent underline-offset-2 hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </p>

        <h2 className="!mt-10">{t("includeTitle")}</h2>
        <ul>
          <li>{t.rich("billing", { strong })}</li>
          <li>{t.rich("solverProblems", { strong })}</li>
          <li>{t.rich("corrections", { strong })}</li>
        </ul>

        <h2>{t("beforeTitle")}</h2>
        <p>{t.rich("beforeBody", { em })}</p>
      </div>
    </div>
  );
}
