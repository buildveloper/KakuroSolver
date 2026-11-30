"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { openCheckout, loadPaddle } from "@/lib/paddle";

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
  const [interval, setInterval] = useState<"monthly" | "yearly">("yearly");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPaddle().catch(() => {
      // Checkout will surface the error when the user tries to pay.
    });
  }, []);

  const monthlyPrice = 4.99;
  const yearlyPrice = 39;
  const savings = Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100);

  async function onUpgrade() {
    setError(null);
    try {
      await openCheckout(interval);
    } catch {
      setError(t("checkoutError"));
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex rounded-control border border-line bg-surface p-1"
        >
          {(["monthly", "yearly"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setInterval(option)}
              aria-pressed={interval === option}
              className={[
                "rounded-[6px] px-4 py-1.5 text-sm font-medium transition-colors",
                interval === option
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
            {t("currentPlan")}
          </Button>
        </Card>

        <Card className="flex flex-col border-accent/40 p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              {t("premium")}
            </h2>
            <span className="rounded-pill bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
              {interval === "yearly" ? `-${savings}%` : t("monthly")}
            </span>
          </div>
          <p className="mt-2 text-3xl font-semibold tnum text-ink">
            ${interval === "monthly" ? monthlyPrice.toFixed(2) : yearlyPrice}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {interval === "monthly" ? t("perMonth") : t("perYear")}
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
          <Button className="mt-6 w-full" onClick={onUpgrade}>
            {t("upgrade")}
          </Button>
          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </Card>
      </div>

      <p className="text-sm text-ink-faint">{t("quotaNote")}</p>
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
