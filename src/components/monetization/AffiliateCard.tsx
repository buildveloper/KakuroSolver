"use client";

import { useTranslations } from "next-intl";
import { affiliates, type Affiliate } from "@content/affiliates";

export function AffiliateCard({ item }: { item: Affiliate }) {
  const t = useTranslations("monetization");

  return (
    <a
      href={item.url}
      rel="sponsored nofollow noopener noreferrer"
      target="_blank"
      className="group flex flex-col justify-between rounded-card border border-line bg-surface p-4 transition-colors duration-180 hover:border-line-strong"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          {item.kind === "app" ? "App" : "Course"}
        </p>
        <h3 className="mt-2 text-[0.9375rem] font-semibold text-ink group-hover:text-accent">
          {item.title}
        </h3>
        <p className="mt-1 text-sm text-ink-muted">{item.byline}</p>
      </div>
      <p className="mt-4 text-xs text-ink-faint">{t("affiliateDisclosure")}</p>
    </a>
  );
}

export function RelatedProducts({ ids }: { ids?: string[] }) {
  const t = useTranslations("monetization");

  // Off by default. These render as product cards, and payment providers review
  // the live domain: physical-goods listings ("Book", "large-print edition")
  // next to a subscribe button read as a shop that sells physical products,
  // which Paddle cannot support as merchant of record. Digital-only until the
  // card content is unambiguously software.
  if (process.env.NEXT_PUBLIC_AFFILIATES_ENABLED !== "true") return null;

  const items = ids
    ? affiliates.filter((item) => ids.includes(item.id))
    : affiliates.slice(0, 3);

  if (items.length === 0) return null;

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">
        {t("relatedTitle")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <AffiliateCard key={item.id} item={item} />
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-faint">{t("affiliateDisclosure")}</p>
    </section>
  );
}
