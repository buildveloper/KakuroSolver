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

/**
 * Feature matrix. `free`/`premium` hold a message key suffix; `true` means the
 * feature is included, `false` means it is not.
 */
const FEATURES = [
  { key: "featureSolver", free: true, premium: true },
  { key: "featureSteps", free: "freeStepsValue", premium: "allStepsValue" },
  { key: "featureCombinations", free: "freeCombinationValue", premium: "allCombinationValue" },
  { key: "featureGrids", free: "freeGridsValue", premium: "allGridsValue" },
  { key: "featureSaves", free: "freeSavesValue", premium: "unlimitedValue" },
  { key: "featureStats", free: "basicValue", premium: "fullBreakdownValue" },
  { key: "featureAds", free: false, premium: true },
  { key: "featureExport", free: false, premium: true },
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
        setError(t("portalError"));
      }
    } catch {
      setError(t("portalError"));
    } finally {
      setBusy(false);
    }
  }

  const cell = (value: true | false | string) => {
    if (typeof value === "string") return t(value as never);
    return value ? t("included") : "—";
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={t("billingInterval")}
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
          <p className="mt-1 text-sm text-ink-muted">
            {t("freeForever", { plan: common("free") })}
          </p>
          <ul className="mt-6 flex flex-1 flex-col gap-2 text-sm">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="flex items-start justify-between gap-4">
                <span className="text-ink-muted">{t(feature.key)}</span>
                <span className="shrink-0 text-ink">{cell(feature.free)}</span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" className="mt-6 w-full" disabled>
            {isPremium ? t("includedInPremium") : t("currentPlan")}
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
                <span className="text-ink-muted">{t(feature.key)}</span>
                <span className="shrink-0 text-ink">{cell(feature.premium)}</span>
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
            <p className="mt-2 text-xs text-ink-faint">{t("accountFirst")}</p>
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
        {t.rich("renewNote", {
          refunds: (chunks) => (
            <Link href="/refunds" className="text-accent underline-offset-2 hover:underline">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </div>
  );
}
