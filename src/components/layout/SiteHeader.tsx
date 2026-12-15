"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { UserMenu } from "@/components/auth/UserMenu";

const NAV_ITEMS = [
  { href: "/", key: "solver" },
  { href: "/daily-kakuro", key: "daily" },
  { href: "/practice", key: "practice" },
  { href: "/world", key: "world" },
  { href: "/tools", key: "tools" },
  { href: "/learn", key: "learn" },
] as const;

export function SiteHeader({ locale }: { locale: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="border-b border-line bg-paper/95 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-baseline gap-2"
          aria-label={t("homeLabel")}
        >
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            kakuro
          </span>
          <span className="text-sm font-medium text-ink-muted">solver</span>
        </Link>

        <nav aria-label={t("mainLabel")} className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`rounded-control px-3 py-2 text-sm transition-colors duration-[120ms] ${
                isActive(item.href)
                  ? "font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <LanguageSwitcher currentLocale={locale} />
          <Link
            href="/sponsor"
            className="hidden rounded-control px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink lg:block"
          >
            {t("sponsor")}
          </Link>
          <UserMenu />
          <button
            type="button"
            className="rounded-control border border-line p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              {open ? (
                <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              ) : (
                <path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label={t("mobileLabel")}
          className="border-t border-line bg-surface px-4 py-3 lg:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2.5 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
            >
              {t(item.key)}
            </Link>
          ))}
          <div className="mt-2 border-t border-line pt-2">
            <Link
              href="/tools"
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2.5 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
            >
              {t("tools")}
            </Link>
            <Link
              href="/kakuro-combinations"
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2.5 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
            >
              {t("combinations")}
            </Link>
            <Link
              href="/kakuro-techniques"
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2.5 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
            >
              {t("techniques")}
            </Link>
            <Link
              href="/sponsor"
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2.5 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
            >
              {t("sponsor")}
            </Link>
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-control bg-accent px-3 py-2.5 text-center text-sm font-medium text-surface"
            >
              {t("signUp")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
