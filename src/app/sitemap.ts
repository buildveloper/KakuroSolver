import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { allArticles } from "@content/articles";
import { translatedLocalesFor } from "@/lib/articles-i18n";
import { siteUrl, hreflangOf, canonicalArticlePath } from "@/lib/seo";

const STATIC_PATHS = [
  { path: "", priority: 1, changeFrequency: "daily" as const },
  { path: "/daily-kakuro", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/practice", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/world", priority: 0.85, changeFrequency: "weekly" as const },
  { path: "/tools", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/kakuro-combinations", priority: 0.95, changeFrequency: "weekly" as const },
  { path: "/how-to-solve-kakuro", priority: 0.95, changeFrequency: "weekly" as const },
  { path: "/kakuro-techniques", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/learn", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/leaderboards", priority: 0.5, changeFrequency: "daily" as const },
  { path: "/sponsor", priority: 0.4, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" as const },
];

/**
 * One page per run length. The per-sum pages under them are the long tail and
 * are discovered from these, so they stay out of the sitemap: adding roughly
 * 250 more paths times 24 locales would be most of the 50k URL budget for a
 * cluster Google already reaches through internal links.
 */
const COMBINATION_LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9];

/**
 * These three pillar articles render at a top-level URL and canonicalise there.
 * Only locales with real translated prose may be listed: every other locale
 * serves the English body with `noindex`, so advertising it in the sitemap
 * invites a crawl of a URL that refuses indexing.
 */
const PILLAR_SLUGS: Record<string, string> = {
  "/kakuro-combinations": "kakuro-combinations",
  "/how-to-solve-kakuro": "how-to-solve-kakuro",
  "/kakuro-techniques": "kakuro-techniques",
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [];

  const localizedUrl = (path: string, locale: string) => {
    if (locale === routing.defaultLocale) return `${base}${path}`;
    return `${base}/${locale}${path}`;
  };

  const alternatesFor = (path: string, available: readonly string[] = routing.locales) => ({
    languages: {
      ...Object.fromEntries(
        available.map((locale) => [hreflangOf(locale), localizedUrl(path, locale)]),
      ),
      "x-default": localizedUrl(path, routing.defaultLocale),
    },
  });

  for (const entry of STATIC_PATHS) {
    if (PILLAR_SLUGS[entry.path]) continue;
    for (const locale of routing.locales) {
      entries.push({
        url: localizedUrl(entry.path, locale),
        lastModified: new Date(),
        changeFrequency: entry.changeFrequency,
        priority: entry.priority,
        alternates: alternatesFor(entry.path),
      });
    }
  }

  for (const entry of STATIC_PATHS) {
    const slug = PILLAR_SLUGS[entry.path];
    if (!slug) continue;

    const available = await translatedLocalesFor(slug);
    for (const locale of available) {
      entries.push({
        url: localizedUrl(entry.path, locale),
        lastModified: new Date(),
        changeFrequency: entry.changeFrequency,
        priority: entry.priority,
        alternates: alternatesFor(entry.path, available),
      });
    }
  }

  for (const length of COMBINATION_LENGTHS) {
    const path = `/kakuro-combinations/${length}`;
    for (const locale of routing.locales) {
      entries.push({
        url: localizedUrl(path, locale),
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: alternatesFor(path),
      });
    }
  }

  /**
   * Articles exist per locale only when a translation has been generated.
   * Everywhere else the page renders the English prose and sends
   * `noindex`, so submitting it here would spend crawl budget on a URL that
   * refuses indexing — the exact cause of Search Console's
   * "Excluded by noindex" report.
   */
  for (const article of allArticles) {
    // These three articles have a canonical top-level URL already listed in
    // STATIC_PATHS. Listing the /learn copy as well would add a duplicate.
    if (canonicalArticlePath[article.slug]) continue;

    const path = `/learn/${article.slug}`;
    const available = await translatedLocalesFor(article.slug);

    for (const locale of available) {
      entries.push({
        url: localizedUrl(path, locale),
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: article.pillarSlug ? 0.7 : 0.65,
        alternates: alternatesFor(path, available),
      });
    }
  }

  return entries;
}
