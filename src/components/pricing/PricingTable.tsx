"use client";

import { useEffect, useState } from "react";
import { useAction, useQuery } from "convex/react";
import { useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { openCheckout, loadPaddle } from "@/lib/paddle";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

const FEATURES = [
  { key: "solver", free: true, premium: true },
  { key: "steps", free: "5 steps", premium: "All steps" },
  { key: "combinations", free: "2–4 cells", premium: "2–9 cells" },
  { key: "grids", free: "Up to 9×9", premium: "Up to 21×21" },
  { key: "saves", free: "3 puzzles", premium: "Unlimited" },
  { key: "stats", free: "Basic", premium: "Full breakdown" },
  { key: "ads", free: false, premium: true },
  { key: "export", free: false, premium: true },
] as const;

export function PricingTable() {
  const t = useTranslations("pricing");
  const common = useTranslations("common");
  const router = useRouter();

  const connected = hasConvex();
  const me = useQuery(api.users.me, connected ? {} : "skip");
  const subscription = useQuery(api.billing.mySubscription, connected ? {} : "skip");
  const createPortalSession = useAction(api.billing.createPortalSession);

  const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("yearly");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isPremium = subscription?.tier === "premium";
  const signedIn = me != null;

  useEffect(() => {
    loadPaddle().catch(() => {
      // Checkout reports the failure when the user actually tries to pay.
    });
  }, []);

  const monthlyPrice = 4.99;
  const yearlyPrice = 39;
  const savings = Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100);

  async function onUpgrade() {
    setError(null);

    // The webhook links a subscription to an account by authUserId, so an
    // account must exist before checkout opens.
    if (!signedIn) {
      router.push("/signup");
      return;
    }

    setBusy(true);
    try {
      await openCheckout(billingInterval, {
        email: me?.email ?? undefined,
        authUserId: me?.authUserId,
      });
    } catch {
      setError(t("checkoutError"));
    } finally {
      setBusy(false);
    }
  }

  async function onManage() {
    setError(null);
    setBusy(true);
    try {
      const result = await createPortalSession({});
      if (result.ok && result.url) {
        window.open(result.url, "_blank", "noopener,noreferrer");
      } else {
        setError("Could not open the subscription portal. Please contact support.");
      }
    } catch {
      setError("Could not open the subscription portal. Please contact support.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex rounded-control border border-line bg-surface p-1"
        >
          {(["monthly", "yearly"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setBillingInterval(option)}
              aria-pressed={billingInterval === option}
              className={[
                "rounded-[6px] px-4 py-1.5 text-sm font-medium transition-colors",
                billingInterval === option
                  ? "bg-accent text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {t(option)}
            </button>
          ))}
        </div>
        <span className="text-sm text-ink-faint">
          {t("yearlyNote", { percent: savings })}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col p-6">
          <h2 className="font-display text-lg font-semibold text-ink">{t("free")}</h2>
          <p className="mt-2 text-3xl font-semibold tnum text-ink">$0</p>
          <p className="mt-1 text-sm text-ink-muted">{common("free")} forever</p>
          <ul className="mt-6 flex flex-1 flex-col gap-2 text-sm">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="flex items-start justify-between gap-4">
                <span className="text-ink-muted">{featureLabel(feature.key)}</span>
                <span className="shrink-0 text-ink">
                  {typeof feature.free === "string"
                    ? feature.free
                    : feature.free
                      ? "Included"
                      : "—"}
                </span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" className="mt-6 w-full" disabled>
            {isPremium ? "Included in Premium" : t("currentPlan")}
          </Button>
        </Card>

        <Card className="flex flex-col border-accent/40 p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              {t("premium")}
            </h2>
            <span className="rounded-pill bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
              {billingInterval === "yearly" ? `-${savings}%` : t("monthly")}
            </span>
          </div>
          <p className="mt-2 text-3xl font-semibold tnum text-ink">
            ${billingInterval === "monthly" ? monthlyPrice.toFixed(2) : yearlyPrice}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {billingInterval === "monthly" ? t("perMonth") : t("perYear")}
          </p>
          <ul className="mt-6 flex flex-1 flex-col gap-2 text-sm">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="flex items-start justify-between gap-4">
                <span className="text-ink-muted">{featureLabel(feature.key)}</span>
                <span className="shrink-0 text-ink">
                  {typeof feature.premium === "string"
                    ? feature.premium
                    : feature.premium
                      ? "Included"
                      : "—"}
                </span>
              </li>
            ))}
          </ul>

          {isPremium ? (
            <Button
              variant="secondary"
              className="mt-6 w-full"
              onClick={onManage}
              disabled={busy}
            >
              {t("manage")}
            </Button>
          ) : (
            <Button className="mt-6 w-full" onClick={onUpgrade} disabled={busy}>
              {t("upgrade")}
            </Button>
          )}

          {!isPremium && !signedIn && (
            <p className="mt-2 text-xs text-ink-faint">
              You will create an account first, so your subscription stays linked.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </Card>
      </div>

      <p className="text-sm text-ink-faint">{t("quotaNote")}</p>

      <p className="text-sm text-ink-muted">
        Subscriptions renew automatically and can be cancelled at any time. See the{" "}
        <Link
          href="/refunds"
          className="text-accent underline-offset-2 hover:underline"
        >
          refund policy
        </Link>{" "}
        for cancellations and refunds. Payments are processed by Paddle as merchant of
        record.
      </p>
    </div>
  );
}

function featureLabel(key: string): string {
  switch (key) {
    case "solver":
      return "Grid entry and solve";
    case "steps":
      return "Step-by-step explanations";
    case "combinations":
      return "Combination analyzer";
    case "grids":
      return "Grid sizes";
    case "saves":
      return "Saved puzzles";
    case "stats":
      return "Personal statistics";
    case "ads":
      return "Ad-free";
    case "export":
      return "Export and print";
    default:
      return key;
  }
}
