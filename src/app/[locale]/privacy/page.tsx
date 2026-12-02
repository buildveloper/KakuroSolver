import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What kakurosolver.com stores, and what it does not.",
};

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <article className="prose-content mx-auto px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Privacy
      </h1>

      <h2>What we store</h2>
      <p>
        If you create an account, we store your email address, a hashed password, your
        solved-puzzle statistics, and any puzzles you save. If you use the solver without
        an account, nothing is sent to a server for the core solve — the calculation runs
        in your browser.
      </p>

      <h2>Photo import</h2>
      <p>
        When you import a photo, the image is sent to a third-party AI provider to read the
        clue cells. The image is not stored after the request completes. If you do not want
        an image processed externally, enter the clues manually — every feature of the
        solver works without photo import.
      </p>

      <h2>Payments</h2>
      <p>
        Subscriptions are handled by Paddle as merchant of record. We never see or store
        your card details. Paddle&apos;s own privacy policy governs the payment data.
        Cancellations and refunds are covered by the{" "}
        <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Advertising</h2>
      <p>
        Free accounts may see display advertising. Premium accounts do not. We do not sell
        personal data.
      </p>

      <h2>Analytics</h2>
      <p>
        We record aggregate usage events — for example, that a page was viewed — without
        building cross-site profiles. We do not use invasive third-party tracking scripts.
      </p>

      <h2>Your rights</h2>
      <p>
        You can request deletion of your account and its associated data at any time.
        Deleting your account removes your saved puzzles, statistics, and email address.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to <a href="mailto:kakurosolver@gmail.com">kakurosolver@gmail.com</a>.
      </p>
    </article>
  );
}
