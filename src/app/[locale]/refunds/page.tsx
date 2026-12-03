import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { alternatesFor } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "refunds" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternatesFor("/refunds", locale),
  };
}

/** The date the policy text was last changed. */
const POLICY_UPDATED = new Date("2026-12-02T00:00:00Z");
const CONTACT_EMAIL = "kakurosolver@gmail.com";

export default async function RefundsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale, namespace: "refunds" });
  const format = await getFormatter({ locale });
  const date = format.dateTime(POLICY_UPDATED, { dateStyle: "long" });

  const email = (chunks: ReactNode) => (
    <a href={`mailto:${CONTACT_EMAIL}`}>{chunks}</a>
  );
  const paddle = (chunks: ReactNode) => (
    <a href="https://paddle.net" rel="noopener noreferrer" target="_blank">
      {chunks}
    </a>
  );

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        {t("h1")}
      </h1>

      <p className="mt-4">{t("intro", { date })}</p>

      <h2>{t("shortTitle")}</h2>
      <ul>
        <li>
          <strong>{t("cancelStrong")}</strong> {t("cancelBody")}
        </li>
        <li>
          <strong>{t("windowStrong")}</strong> {t("windowBody")}
        </li>
        <li>
          <strong>{t("tryStrong")}</strong> {t("tryBody")}
        </li>
      </ul>

      <h2>{t("whoTitle")}</h2>
      <p>
        {t.rich("whoBody1", {
          strong: (chunks) => <strong>{chunks}</strong>,
        })}
      </p>
      <p>{t("whoBody2")}</p>

      <h2>{t("requestTitle")}</h2>
      <p>{t.rich("requestBody1", { mail: email, email: CONTACT_EMAIL })}</p>
      <p>{t.rich("requestBody2", { paddle })}</p>

      <h2>{t("cancelTitle")}</h2>
      <p>{t.rich("cancelSubBody1", { paddle })}</p>
      <p>{t("cancelSubBody2")}</p>

      <h2>{t("accountTitle")}</h2>
      <p>{t("accountBody")}</p>

      <h2>{t("statutoryTitle")}</h2>
      <p>{t("statutoryBody1")}</p>
      <p>{t("statutoryBody2")}</p>

      <h2>{t("brokenTitle")}</h2>
      <p>{t("brokenBody")}</p>

      <h2>{t("chargebackTitle")}</h2>
      <p>{t("chargebackBody")}</p>

      <h2>{t("changesTitle")}</h2>
      <p>{t("changesBody")}</p>

      <h2>{t("contactTitle")}</h2>
      <p>{t.rich("contactBody", { mail: email, email: CONTACT_EMAIL })}</p>
    </article>
  );
}
