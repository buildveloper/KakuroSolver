import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms that apply to using kakurosolver.com.",
};

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Terms of use
      </h1>

      <h2>The service</h2>
      <p>
        kakurosolver.com provides a free Kakuro solver and a set of learning resources. The
        core solver is free to use. A paid tier adds features such as unlimited step
        explanations, larger grids and ad-free browsing.
      </p>

      <h2>Accounts</h2>
      <p>
        You are responsible for keeping your password secure. Because account recovery
        relies on the recovery code shown at signup, keep that code somewhere safe. We
        cannot recover an account without it.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not attempt to disrupt the service, scrape it at volume, or use it to
        redistribute content commercially without permission. Automated solving of puzzles
        for personal use is fine.
      </p>

      <h2>Subscriptions</h2>
      <p>
        Subscriptions are billed through Paddle, our merchant of record, and renew
        automatically until cancelled. Cancelling stops future charges and takes effect at
        the end of the period you have already paid for. Refunds and cancellations are
        described in the <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Content accuracy</h2>
      <p>
        The educational content is written in good faith and checked for accuracy, but we
        make no warranty that every explanation is free of error. If you spot something
        wrong, please report it.
      </p>

      <h2>Affiliate links</h2>
      <p>
        Some outbound links are affiliate links, marked as such, which may earn a commission
        at no cost to you. Recommendations are based on usefulness to the reader, not on
        commission rates.
      </p>

      <h2>Changes</h2>
      <p>
        These terms may be updated as the service changes. Continued use after an update
        constitutes acceptance of the revised terms.
      </p>
    </article>
  );
}
