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
  const t = await getTranslations({ locale, namespace: "terms" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternatesFor("/terms", locale),
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale, namespace: "terms" });

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        {t("h1")}
      </h1>

      <h2>{t("serviceTitle")}</h2>
      <p>{t("serviceBody")}</p>

      <h2>{t("accountsTitle")}</h2>
      <p>{t("accountsBody")}</p>

      <h2>{t("useTitle")}</h2>
      <p>{t("useBody")}</p>

      <h2>{t("subscriptionsTitle")}</h2>
      <p>
        {t.rich("subscriptionsBody", {
          refunds: (chunks) => <Link href="/refunds">{chunks}</Link>,
        })}
      </p>

      <h2>{t("accuracyTitle")}</h2>
      <p>{t("accuracyBody")}</p>

      <h2>{t("affiliateTitle")}</h2>
      <p>{t("affiliateBody")}</p>

      <h2>{t("changesTitle")}</h2>
      <p>{t("changesBody")}</p>
    </article>
  );
}
