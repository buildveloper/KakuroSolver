import { locales } from "@/i18n/routing";

export function siteUrl(locale?: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kakurosolver.com";
  const clean = base.replace(/\/$/, "");
  if (!locale || locale === "en") return clean;
  return `${clean}/${locale}`;
}

export function absoluteUrl(path: string, locale?: string): string {
  const base = siteUrl(locale);
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function localizedPath(path: string, locale: string): string {
  if (locale === "en") return path;
  return `/${locale}${path === "/" ? "" : path}`;
}

export const hreflangMap: Record<string, string> = {
  "zh-CN": "zh-Hans",
};

export function hreflangOf(locale: string): string {
  return hreflangMap[locale] ?? locale;
}

/**
 * Canonical + hreflang for one path.
 *
 * Next.js *replaces* the `alternates` object rather than deep-merging it, so a
 * page that sets only `canonical` silently drops the layout's `languages`.
 * Every page must therefore build both here.
 */
export function alternatesFor(path: string, locale: string) {
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;

  return {
    canonical: locale === "en" ? cleanPath || "/" : `/${locale}${cleanPath}`,
    languages: Object.fromEntries(
      locales.map((code) => [
        hreflangOf(code),
        code === "en" ? cleanPath || "/" : `/${code}${cleanPath}`,
      ]),
    ),
  };
}
