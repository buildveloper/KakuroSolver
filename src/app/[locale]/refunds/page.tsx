import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Refund policy",
  description:
    "How refunds and cancellations work for KakuroSolver Premium subscriptions, processed by Paddle as merchant of record.",
};

const CONTACT_EMAIL = "kakurosolver@gmail.com";

export default async function RefundsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Refund policy
      </h1>

      <p className="mt-4">
        KakuroSolver Premium is a digital subscription. This page explains how
        cancellations and refunds work. Last updated 2 December 2026.
      </p>

      <h2>The short version</h2>
      <ul>
        <li>
          <strong>Cancel any time.</strong> Your subscription stops renewing at the end of
          the current billing period.
        </li>
        <li>
          <strong>14 days to change your mind.</strong> Request a refund within 14 days of
          a charge and we will refund it, whether or not you have used the service.
        </li>
        <li>
          <strong>Try it free first.</strong> The solver, daily puzzle and combination
          reference are free, so you can judge the site before paying.
        </li>
      </ul>

      <h2>Who processes the refund</h2>
      <p>
        Payments are handled by <strong>Paddle</strong>, which acts as merchant of record.
        That means Paddle is the seller on your receipt, collects any applicable tax, and
        issues refunds. Card details are never seen or stored by us.
      </p>
      <p>
        Refunds are returned to the original payment method through Paddle. Once a refund
        is approved, it typically appears within five to ten business days, depending on
        your bank or card issuer. Any transaction taxes Paddle collected are refunded with
        it.
      </p>

      <h2>Requesting a refund</h2>
      <p>
        Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address on
        your account, or use the link in your Paddle receipt email. Include the email
        address you signed up with and, if you have it, the Paddle order or invoice
        number. You do not need to give a reason.
      </p>
      <p>
        If you cannot find your receipt, Paddle can look up a purchase by email at{" "}
        <a href="https://paddle.net" rel="noopener noreferrer" target="_blank">
          paddle.net
        </a>
        .
      </p>

      <h2>Cancelling a subscription</h2>
      <p>
        You can cancel at any time without contacting us. Open your Paddle receipt email
        and follow the subscription link, or use the same link from{" "}
        <a href="https://paddle.net" rel="noopener noreferrer" target="_blank">
          paddle.net
        </a>
        .
      </p>
      <p>
        Cancellation takes effect at the end of the billing period you have already paid
        for. Premium features stay available until then, and you are not charged again
        afterwards.
      </p>

      <h2>What happens to your account</h2>
      <p>
        A refund or cancellation does not delete your account. Your saved puzzles, solve
        history and statistics are kept, so nothing is lost if you subscribe again later.
        The account simply returns to the free tier: five steps of explanation per solve,
        grids up to 9×9, three saved puzzles, and advertising.
      </p>

      <h2>Your statutory rights</h2>
      <p>
        Consumers in the European Union, European Economic Area and United Kingdom have a
        14-day right to withdraw from a digital purchase. We do not apply the usual
        exception for having started to use the service, so if you are in that 14-day
        window a refund is available whether or not you have used Premium.
      </p>
      <p>
        Nothing on this page limits rights you have under the mandatory consumer law of
        your country.
      </p>

      <h2>If something is broken</h2>
      <p>
        If the solver fails to work and we cannot fix it, you are entitled to a refund for
        the period affected. Tell us what happened with the grid size and, if you can, a
        link to the puzzle — most reports are fixed quickly.
      </p>

      <h2>Please talk to us before a chargeback</h2>
      <p>
        A chargeback usually takes longer to resolve than a refund request and can suspend
        access while it is investigated. Email us first and we will almost always settle it
        the same day.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If this policy changes, the version on this page applies from the date shown at the
        top. Changes do not affect refund rights for purchases already made.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about a payment or this policy:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </article>
  );
}
