"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { hasConvex } from "@/components/providers/ConvexClientProvider";

/**
 * Shows sign-in state in the header. While Convex is still loading it renders
 * nothing rather than flashing "Create account" at a signed-in user.
 */
export function UserMenu() {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  const router = useRouter();
  const { signOut } = useAuthActions();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const me = useQuery(api.users.me, hasConvex() ? {} : "skip");

  if (!hasConvex()) {
    return (
      <Link
        href="/signup"
        className="hidden rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-accent-hover sm:block"
      >
        {t("signUp")}
      </Link>
    );
  }

  if (me === undefined) {
    return <div className="hidden h-9 w-20 sm:block" aria-hidden="true" />;
  }

  if (me === null) {
    return (
      <>
        <Link
          href="/login"
          className="hidden rounded-control px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink sm:block"
        >
          {t("signIn")}
        </Link>
        <Link
          href="/signup"
          className="hidden rounded-control bg-accent px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-accent-hover sm:block"
        >
          {t("signUp")}
        </Link>
      </>
    );
  }

  // Prefer an explicit display name. Falling back to the email handle gives a
  // long slug like "menu-1796...example.com", which is noise in a header.
  const email = me.email ?? me.handle ?? "";
  const localPart = email.includes("@") ? email.split("@")[0] : email;
  const label = me.displayName ?? localPart ?? "Account";
  const initial = label.trim().charAt(0).toUpperCase();

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-1.5 text-sm transition-colors hover:border-line-strong"
      >
        <span
          aria-hidden="true"
          className="grid h-6 w-6 place-items-center rounded-pill bg-accent text-xs font-semibold text-surface"
        >
          {initial}
        </span>
        <span className="max-w-32 truncate text-ink">{label}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-full mt-2 w-52 overflow-hidden rounded-card border border-line bg-surface"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="truncate text-xs text-ink-faint">{me.email ?? me.handle}</p>
          </div>
          <Link
            href="/stats"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            {t("stats")}
          </Link>
          <Link
            href="/world"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            {t("world")}
          </Link>
          {me.role === "admin" && (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-3 py-2 text-sm font-medium text-accent hover:bg-accent-soft"
            >
              Revenue proof
            </Link>
          )}
          <Link
            href="/leaderboards"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            {t("leaderboards")}
          </Link>
          <Link
            href="/sponsor"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            {t("sponsor")}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={busy}
            className="block w-full border-t border-line px-3 py-2 text-start text-sm text-ink-muted hover:bg-accent-soft hover:text-ink"
          >
            {busy ? common("loading") : t("signOut")}
          </button>
        </div>
      )}
    </div>
  );
}
