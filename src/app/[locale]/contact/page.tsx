import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach the team behind kakurosolver.com.",
};

const CONTACT_EMAIL = "kakurosolver@gmail.com";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const subject = encodeURIComponent("kakurosolver.com enquiry");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-tight text-ink">
        Contact
      </h1>

      <div className="prose-content mt-8">
        <p>
          Questions about the solver, a subscription, your account, or a correction to
          one of the guides — email is the fastest way to reach a human.
        </p>

        <p className="mt-6">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}
            className="text-lg font-medium text-accent underline-offset-2 hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </p>

        <h2 className="!mt-10">What to include</h2>
        <ul>
          <li>
            <strong>Billing:</strong> the email on your account and the Paddle receipt
            number. Never send card details.
          </li>
          <li>
            <strong>Solver problems:</strong> the grid size and, if possible, the clue
            totals you entered. A shared puzzle link is ideal.
          </li>
          <li>
            <strong>Content corrections:</strong> the page URL and the specific claim
            that looks wrong.
          </li>
        </ul>

        <h2>Before you write</h2>
        <p>
          Subscription management is self-service: open the account menu, choose the
          plan card, and use <em>Manage subscription</em> to change or cancel. Refunds
          follow Paddle&apos;s policy, since Paddle processes payments as merchant of
          record.
        </p>
      </div>
    </div>
  );
}
