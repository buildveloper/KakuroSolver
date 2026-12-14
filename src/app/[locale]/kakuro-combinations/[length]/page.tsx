import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/content/JsonLd";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CombinationCheatSheet } from "@/components/combinations/CombinationCheatSheet";
import { combinationsForLength, digitsInEveryCombination, maskToDigits } from "@/lib/kakuro/combinations";
import { alternatesFor, absoluteUrl, siteUrl } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";

const LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9];

export function generateStaticParams() {
  return LENGTHS.map((length) => ({ length: String(length) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; length: string }>;
}): Promise<Metadata> {
  const { locale, length } = await params;
  if (!LENGTHS.includes(Number(length))) return {};
  const t = await getTranslations({ locale, namespace: "combinationsPage" });
  const path = `/kakuro-combinations/${length}`;
  return {
    title: t("lengthTitle", { length }),
    description: t("lengthDescription", { length }),
    alternates: alternatesFor(path, locale),
    openGraph: {
      type: "article",
      title: t("lengthTitle", { length }),
      description: t("lengthDescription", { length }),
      url: absoluteUrl(path, locale),
      images: [{ url: absoluteUrl("/og"), width: 1200, height: 630 }],
    },
  };
}

export default async function CombinationsByLength({
  params,
}: {
  params: Promise<{ locale: string; length: string }>;
}) {
  const { locale, length: raw } = await params;
  setRequestLocale(locale as Locale);

  const length = Number(raw);
  if (!LENGTHS.includes(length)) notFound();

  const t = await getTranslations({ locale, namespace: "combinationsPage" });
  const solver = await getTranslations({ locale, namespace: "solver" });
  const info = combinationsForLength(length);
  if (info.length === 0) notFound();

  const path = `/kakuro-combinations/${length}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${absoluteUrl(path, locale)}#list`,
    name: t("lengthTitle", { length }),
    description: t("lengthDescription", { length }),
    numberOfItems: info.length,
    itemListElement: info.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: t("sumTitle", { length, sum: item.sum }),
      url: absoluteUrl(`${path}/${item.sum}`, locale),
    })),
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
      { "@type": "ListItem", position: 3, name: t("lengthTitle", { length }) },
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
          <span className="text-ink-muted">{length}</span>
        </nav>

        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
          {t("lengthTitle", { length })}
        </h1>
        <p className="mt-3 max-w-[62ch] text-lg text-ink-muted">
          {t("lengthDescription", { length })}
        </p>

        <div className="mt-8 overflow-hidden rounded-card border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-line">
                <th className="px-4 py-2 text-start font-medium text-ink">{t("colSum")}</th>
                <th className="px-4 py-2 text-end font-medium text-ink">{t("colCount")}</th>
                <th className="px-4 py-2 text-start font-medium text-ink">{t("colDigits")}</th>
              </tr>
            </thead>
            <tbody>
              {info.map((item) => {
                const every = digitsInEveryCombination(length, item.sum);
                const only = item.count === 1;
                return (
                  <tr key={item.sum} className="border-b border-line/60 last:border-0">
                    <td className="px-4 py-2 tnum">
                      <Link
                        href={`/kakuro-combinations/${length}/${item.sum}`}
                        className="text-ink hover:text-accent"
                      >
                        {item.sum}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-end tnum text-ink-muted">
                      {item.count}
                      {only && (
                        <span className="ms-2 rounded-pill bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                          {solver("onlyCombination")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 tnum text-ink-muted">
                      {maskToDigits(item.masks[0]).join(" ")}
                      {every.length > 0 && (
                        <span className="ms-2 text-xs text-ink-faint">
                          {t("always", { digits: every.join(" ") })}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <CombinationCheatSheet length={length} locale={locale} />

        <nav className="mt-10 flex flex-wrap gap-2" aria-label={t("otherLengths")}>
          {[2, 3, 4, 5, 6, 7, 8, 9].map((option) => (
            <Link
              key={option}
              href={`/kakuro-combinations/${option}`}
              aria-current={option === length ? "page" : undefined}
              className={
                option === length
                  ? "rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-surface"
                  : "rounded-control border border-line px-3 py-1.5 text-sm text-ink-muted hover:text-ink"
              }
            >
              {option}
            </Link>
          ))}
        </nav>

        <AdSlot slot="article-footer" className="mt-12" />
      </div>
    </>
  );
}
