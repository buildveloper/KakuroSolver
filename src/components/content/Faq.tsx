import { JsonLd } from "@/components/content/JsonLd";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Visible FAQ plus the matching FAQPage node. Both come from the same array, so
 * the markup can never describe a question the page does not show.
 */
export function Faq({
  title,
  items,
  className = "",
}: {
  title: string;
  items: FaqItem[];
  className?: string;
}) {
  if (items.length === 0) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <section className={className}>
      <JsonLd data={schema} />
      <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
      <dl className="mt-6 flex flex-col gap-6">
        {items.map((item) => (
          <div key={item.question}>
            <dt className="font-semibold text-ink">{item.question}</dt>
            <dd className="mt-2 max-w-[62ch] text-ink-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
