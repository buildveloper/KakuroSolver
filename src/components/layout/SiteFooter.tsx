"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FeedbackDialog } from "@/components/feedback/FeedbackDialog";
import { LeadForm } from "@/components/leads/LeadForm";
import { SupportLink } from "@/components/support/SupportLink";

const COLUMNS = [
  {
    titleKey: "product",
    links: [
      { href: "/", labelKey: "solver" },
      { href: "/daily-kakuro", labelKey: "daily" },
      { href: "/practice", labelKey: "practice" },
      { href: "/world", labelKey: "world" },
      { href: "/leaderboards", labelKey: "leaderboards" },
    ],
  },
  {
    titleKey: "learn",
    links: [
      { href: "/tools", labelKey: "tools" },
      { href: "/how-to-solve-kakuro", labelKey: "howTo" },
      { href: "/kakuro-combinations", labelKey: "combinations" },
      { href: "/kakuro-techniques", labelKey: "techniques" },
    ],
  },
] as const;

export function SiteFooter({ locale }: { locale: string }) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const site = useTranslations("site");
  const monetization = useTranslations("monetization");
  const support = useTranslations("support");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-semibold text-ink">kakuro</span>
              <span className="text-sm text-ink-muted">solver</span>
            </div>
            <p className="mt-3 max-w-[34ch] text-sm text-ink-muted">{t("builtFor")}</p>
            <LeadForm locale={locale} />
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.titleKey} aria-label={t(column.titleKey)}>
              <h2 className="text-sm font-semibold text-ink">{t(column.titleKey)}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-muted transition-colors hover:text-ink"
                    >
                      {link.labelKey === "solver" ? site("name") : nav(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-sm font-semibold text-ink">{t("company")}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <Link href="/contact" className="text-sm text-ink-muted hover:text-ink">
                  {t("contact")}
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="text-sm text-ink-muted hover:text-ink">
                  {t("sponsor")}
                </Link>
              </li>
              <li>
                <SupportLink
                  placement="footer"
                  className="text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  {support("footer")}
                </SupportLink>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-ink-muted hover:text-ink">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-ink-muted hover:text-ink">
                  {t("terms")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-faint">{t("copyright", { year })}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
            <FeedbackDialog locale={locale} />
            <p className="text-sm text-ink-faint">{monetization("adDisclosure")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
