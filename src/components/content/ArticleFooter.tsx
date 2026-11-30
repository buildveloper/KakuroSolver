"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { AffiliateCard, RelatedProducts } from "@/components/monetization/AffiliateCard";
import { AdSlot } from "@/components/monetization/AdSlot";

export function ArticleFooter({
  ctaTitle,
  ctaBody,
  ctaButton,
  relatedTitle,
  related,
}: {
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  relatedTitle: string;
  related: { slug: string; title: string }[];
}) {
  return (
    <>
      <div className="my-12">
        <AdSlot slot="article-mid" />
      </div>

      <section className="rounded-card border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-ink">{ctaTitle}</h2>
        <p className="mt-2 max-w-[52ch] text-[0.9375rem] text-ink-muted">{ctaBody}</p>
        <Button className="mt-6" href="/">
          {ctaButton}
        </Button>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">
            {relatedTitle}
          </h2>
          <ul className="flex flex-col gap-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/learn/${item.slug}`}
                  className="text-[0.9375rem] text-ink-muted underline-offset-2 hover:text-ink hover:underline"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <RelatedProducts />
    </>
  );
}

export { AffiliateCard };
