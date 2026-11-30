export function siteUrl(locale?: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kakurosolver.com";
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
