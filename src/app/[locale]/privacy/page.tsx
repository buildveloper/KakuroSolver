import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { alternatesFor } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternatesFor("/privacy", locale),
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale, namespace: "privacy" });
  const email = "kakurosolver@gmail.com";

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        {t("h1")}
      </h1>

      <h2>{t("storeTitle")}</h2>
      <p>{t("storeBody")}</p>

      <h2>{t("photoTitle")}</h2>
      <p>{t("photoBody")}</p>

      <h2>{t("paymentsTitle")}</h2>
      <p>
        {t.rich("paymentsBody", {
          refunds: (chunks) => <Link href="/refunds">{chunks}</Link>,
        })}
      </p>

      <h2>{t("adsTitle")}</h2>
      <p>{t("adsBody")}</p>

      <h2>{t("analyticsTitle")}</h2>
      <p>{t("analyticsBody")}</p>

      <h2>{t("rightsTitle")}</h2>
      <p>{t("rightsBody")}</p>

      <h2>{t("contactTitle")}</h2>
      <p>
        {t.rich("contactBody", {
          mail: (chunks) => <a href={`mailto:${email}`}>{chunks}</a>,
          email,
        })}
      </p>
    </article>
  );
}
