import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing, isLocale, defaultLocale } from "./i18n/routing";
import { COUNTRY_LOCALE, BOT_USER_AGENT } from "./lib/geo";

const intlMiddleware = createMiddleware(routing);

/** Written by LanguageSwitcher. Absent until the visitor makes a choice. */
export const LOCALE_COOKIE = "KKS_LOCALE";

const LEGACY = /^\/(?:([a-z]{2}(?:-[A-Za-z]{2,4})?)\/)?(pricing|refunds)\/?$/;

/**
 * Locale resolution, in priority order:
 *
 *   1. A URL that already carries a locale — never touched.
 *   2. The visitor's explicit choice, persisted in KKS_LOCALE.
 *   3. Bots — never redirected (see BOT_USER_AGENT).
 *   4. Geography, from the country header the host injects.
 *   5. next-intl: Accept-Language, then English.
 *
 * next-intl's own cookie stays off in routing.ts; re-enabling it would let a
 * first visit pin the site forever and outrank Accept-Language on every later
 * request, which is why this one replaces it.
 */
export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const legacy = LEGACY.exec(pathname);
  if (legacy) {
    const [, prefix, page] = legacy;
    const keep = prefix && isLocale(prefix) && prefix !== defaultLocale ? `/${prefix}` : "";
    const target = page === "pricing" ? `${keep}/` : `${keep}/terms`;
    return NextResponse.redirect(new URL(target, request.url), 301);
  }

  if (hasLocalePrefix(pathname)) return intlMiddleware(request);

  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return intlMiddleware(request);

  if (BOT_USER_AGENT.test(request.headers.get("user-agent") ?? "")) {
    return intlMiddleware(request);
  }

  // Dev override: /?__geo=JP exercises the production path locally, where the
  // country header does not exist.
  const override = searchParams.get("__geo")?.toUpperCase();
  if (override && isLocale(COUNTRY_LOCALE[override])) {
    const target = COUNTRY_LOCALE[override]!;
    const url = request.nextUrl.clone();
    url.searchParams.delete("__geo");
    url.pathname = target === defaultLocale ? pathname : `/${target}${pathname === "/" ? "" : pathname}`;
    const res = NextResponse.redirect(url, 307);
    res.cookies.set(LOCALE_COOKIE, target, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
    return res;
  }

  if (process.env.GEO_LOCALE_REDIRECT !== "off") {
    const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
    const target = country ? COUNTRY_LOCALE[country] : undefined;

    if (target && target !== defaultLocale) {
      const url = request.nextUrl.clone();
      url.pathname = `/${target}${pathname === "/" ? "" : pathname}`;
      const res = NextResponse.redirect(url, 307);
      // The outcome depends on both headers, so no shared cache may reuse it.
      res.headers.set("Vary", "Accept-Language, x-vercel-ip-country");
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
  }

  return intlMiddleware(request);
}

function hasLocalePrefix(pathname: string): boolean {
  for (const locale of routing.locales) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return true;
  }
  return false;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|auth|og|ads\\.txt|.*\\..*).*)"],
};
