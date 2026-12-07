import { locales } from "@/i18n/routing";

/**
 * The production site has one canonical origin: https + www.
 * Vercel can still hold a stale apex value in NEXT_PUBLIC_SITE_URL, so normalise
 * the known kakurosolver.com hosts here rather than letting a bad env value
 * produce apex canonicals and a redirecting sitemap.
 */
export function canonicalOrigin(raw: string): string {
  const clean = raw.replace(/\/$/, "");
  try {
    const url = new URL(clean);
    if (url.hostname === "kakurosolver.com" || url.hostname === "www.kakurosolver.com") {
      return "https://www.kakurosolver.com";
    }
  } catch {
    // Keep non-URL values intact; callers already have a safe default.
  }
  return clean;
}

export function siteUrl(locale?: string): string {
  const base = canonicalOrigin(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kakurosolver.com",
  );
  if (!locale || locale === "en") return base;
  return `${base}/${locale}`;
}

export function absoluteUrl(path: string, locale?: string): string {
  const base = siteUrl(locale);
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function localizedPath(path: string, locale: string): string {
  if (locale === "en") return path;
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Canonical for a noindex utility page: self-referencing, no language cluster. */
export function canonicalOnly(path: string, locale: string) {
  return { canonical: localizedPath(path, locale) };
}

/**
 * Pillar articles are rendered at both /learn/<slug> and a top-level URL.
 * The top-level URL is the canonical one; the /learn copy stays reachable so
 * existing links keep working.
 */
export const canonicalArticlePath: Record<string, string> = {
  "kakuro-combinations": "/kakuro-combinations",
  "how-to-solve-kakuro": "/how-to-solve-kakuro",
  "kakuro-techniques": "/kakuro-techniques",
};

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
 *
 * `available` narrows the cluster to locales that actually serve this content.
 * Articles pass their real translation set, because an untranslated article is
 * English prose under a foreign URL and is served noindex — advertising it as
 * an alternate would point crawlers at a page that refuses indexing.
 */
export function alternatesFor(
  path: string,
  locale: string,
  available?: readonly string[],
): { canonical: string; languages: Record<string, string> } {
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const pathFor = (code: string) =>
    code === "en" ? cleanPath || "/" : `/${code}${cleanPath}`;

  return {
    canonical: pathFor(locale),
    languages: {
      ...Object.fromEntries((available ?? locales).map((code) => [hreflangOf(code), pathFor(code)])),
      "x-default": cleanPath || "/",
    },
  };
}
