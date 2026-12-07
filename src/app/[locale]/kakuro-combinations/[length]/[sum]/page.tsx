import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/content/JsonLd";
import { AdSlot } from "@/components/monetization/AdSlot";
import {
  combinationInfo,
  combinationsForLength,
  digitsInEveryCombination,
  digitsInNoCombination,
  isValidSum,
  maskHas,
  maskToDigits,
} from "@/lib/kakuro/combinations";
import { alternatesFor, absoluteUrl, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

/**
 * Content is a pure function of (length, sum) and never changes, so these are
 * rendered on first request and then cached for a week instead of bloating the
 * build with a few thousand static pages.
 */
export const dynamicParams = true;
export const revalidate = 604800;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; length: string; sum: string }>;
}): Promise<Metadata> {
  const { locale, length, sum } = await params;
  const info = combinationInfo(Number(length), Number(sum));
  if (!info) return {};
  const t = await getTranslations({ locale, namespace: "combinationsPage" });
  const path = `/kakuro-combinations/${length}/${sum}`;
  return {
    title: t("sumTitle", { length: Number(length), sum: Number(sum) }),
    description: t("sumDescription", {
      length: Number(length),
      sum: Number(sum),
      count: info.count,
    }),
    alternates: alternatesFor(path, locale),
    openGraph: {
      type: "article",
      title: t("sumTitle", { length: Number(length), sum: Number(sum) }),
      description: t("sumDescription", {
        length: Number(length),
        sum: Number(sum),
        count: info.count,
      }),
      url: absoluteUrl(path, locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function CombinationDetail({
  params,
}: {
  params: Promise<{ locale: string; length: string; sum: string }>;
}) {
  const { locale, length: rawLength, sum: rawSum } = await params;
  setRequestLocale(locale as Locale);

  const length = Number(rawLength);
  const sum = Number(rawSum);
  if (!isValidSum(length, sum)) notFound();

  const info = combinationInfo(length, sum);
  if (!info || info.count === 0) notFound();

  const t = await getTranslations({ locale, namespace: "combinationsPage" });
  const combos = await getTranslations({ locale, namespace: "combinations" });
  const every = digitsInEveryCombination(length, sum);
  const never = digitsInNoCombination(length, sum);
  const path = `/kakuro-combinations/${length}/${sum}`;
  const isEnglish = locale === "en";
  const frequency = Array.from({ length: 9 }, (_, index) => {
    const digit = index + 1;
    return {
      digit,
      count: info.masks.filter((mask) => maskHas(mask, digit)).length,
    };
  });
  const exampleDigits = maskToDigits(info.masks[0]);
  const exampleExcluded = Array.from({ length: 9 }, (_, index) => index + 1).filter(
    (digit) => !maskHas(info.masks[0], digit),
  );
  const siblingSums = combinationsForLength(length);
  const guideHref =
    length === 2
      ? "/learn/two-cell-combinations"
      : length === 3
        ? "/learn/three-cell-combinations"
        : length === 4
          ? "/learn/four-cell-combinations"
          : length === 5
            ? "/learn/five-cell-combinations"
            : "/learn/unique-sums-in-kakuro";

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(path, locale)}#page`,
    name: t("sumTitle", { length, sum }),
    description: t("sumDescription", { length, sum, count: info.count }),
    inLanguage: locale,
    isPartOf: { "@id": `${siteUrl()}/#website` },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kakuro Solver", item: siteUrl(locale) },
      {
        "@type": "ListItem",
        position: 2,
        name: t("hubTitle"),
        item: absoluteUrl("/kakuro-combinations", locale),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: t("lengthTitle", { length }),
        item: absoluteUrl(`/kakuro-combinations/${length}`, locale),
      },
      { "@type": "ListItem", position: 4, name: String(sum) },
    ],
  };

  return (
    <>
      <JsonLd data={[schema, breadcrumb]} />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-faint">
          <Link href="/kakuro-combinations" className="hover:text-ink">
            {t("hubTitle")}
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/kakuro-combinations/${length}`} className="hover:text-ink">
            {length}
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink-muted">{sum}</span>
        </nav>

        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
          {t("sumTitle", { length, sum })}
        </h1>
        <p className="mt-3 max-w-[62ch] text-lg text-ink-muted">
          {t("sumDescription", { length, sum, count: info.count })}
        </p>

        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-card border border-line bg-surface p-4">
            <dt className="text-xs uppercase tracking-wide text-ink-faint">{t("colCount")}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tnum text-ink">{info.count}</dd>
          </div>
          <div className="rounded-card border border-line bg-surface p-4">
            <dt className="text-xs uppercase tracking-wide text-ink-faint">{t("colEvery")}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tnum text-ink">
              {every.length > 0 ? every.join(", ") : "—"}
            </dd>
          </div>
          <div className="rounded-card border border-line bg-surface p-4">
            <dt className="text-xs uppercase tracking-wide text-ink-faint">{t("colNever")}</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tnum text-ink">
              {never.length > 0 ? never.join(", ") : "—"}
            </dd>
          </div>
        </dl>

        {isEnglish && (
          <section className="mt-8 rounded-card border border-line bg-surface p-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              {t("insightHeading")}
            </h2>
            <p className="mt-2 text-ink-muted">
              {info.count === 1
                ? t("insightUnique")
                : t("insightMultiple", { count: info.count })}
            </p>
            {every.length > 0 && (
              <p className="mt-2 text-ink-muted">
                {t("insightEvery", { digits: every.join(", ") })}
              </p>
            )}
            {never.length > 0 && (
              <p className="mt-2 text-ink-muted">
                {t("insightNever", { digits: never.join(", ") })}
              </p>
            )}
          </section>
        )}

        <h2 className="mt-10 font-display text-xl font-semibold text-ink">{t("setsHeading")}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {info.masks.map((mask) => (
            <li
              key={mask}
              className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm tnum text-ink"
            >
              {maskToDigits(mask).join(" ")}
            </li>
          ))}
        </ul>

        <h2 className="mt-10 font-display text-xl font-semibold text-ink">{t("howHeading")}</h2>
        <p className="mt-3 max-w-[62ch] text-ink-muted">{t("howBody", { length, sum })}</p>

        {isEnglish && (
          <>
            <h2 className="mt-10 font-display text-xl font-semibold text-ink">
              {t("frequencyHeading")}
            </h2>
            <ul className="mt-3 grid gap-1 text-sm text-ink-muted sm:grid-cols-2">
              {frequency.map(({ digit, count }) => (
                <li key={digit}>{t("frequencyLine", { digit, count, total: info.count })}</li>
              ))}
            </ul>

            <h2 className="mt-10 font-display text-xl font-semibold text-ink">
              {t("exampleHeading")}
            </h2>
            <p className="mt-3 max-w-[62ch] text-ink-muted">
              {t("exampleBody", { digits: exampleDigits.join("-") })}
            </p>
            {exampleExcluded.length > 0 && (
              <p className="mt-2 max-w-[62ch] text-ink-muted">
                {t("exampleExcluded", { digits: exampleExcluded.join(", ") })}
              </p>
            )}

            <h2 className="mt-10 font-display text-xl font-semibold text-ink">
              {t("allSums", { length })}
            </h2>
            <nav className="mt-3 flex flex-wrap gap-2" aria-label={t("allSums", { length })}>
              {siblingSums.map((item) => (
                <Link
                  key={item.sum}
                  href={`/kakuro-combinations/${length}/${item.sum}`}
                  aria-current={item.sum === sum ? "page" : undefined}
                  className={
                    item.sum === sum
                      ? "rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-surface"
                      : "rounded-control border border-line px-3 py-1.5 text-sm text-ink-muted hover:text-ink"
                  }
                >
                  {item.sum}
                </Link>
              ))}
            </nav>
            <p className="mt-4 text-sm">
              <Link href={guideHref} className="text-accent hover:underline">
                {combos("learnMore")}
              </Link>
            </p>
          </>
        )}

        <nav className="mt-10 flex items-center justify-between gap-3" aria-label={t("nearby")}>
          {isValidSum(length, sum - 1) && combinationInfo(length, sum - 1) ? (
            <Link
              href={`/kakuro-combinations/${length}/${sum - 1}`}
              className="text-sm text-ink-muted hover:text-ink"
            >
              ← {sum - 1}
            </Link>
          ) : (
            <span />
          )}
          <Link
            href={`/kakuro-combinations/${length}`}
            className="text-sm text-ink-muted hover:text-ink"
          >
            {t("allSums", { length })}
          </Link>
          {isValidSum(length, sum + 1) && combinationInfo(length, sum + 1) ? (
            <Link
              href={`/kakuro-combinations/${length}/${sum + 1}`}
              className="text-sm text-ink-muted hover:text-ink"
            >
              {sum + 1} →
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <AdSlot slot="article-footer" className="mt-12" />
      </div>
    </>
  );
}
