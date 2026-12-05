import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { allArticles } from "@content/articles";
import { siteUrl, hreflangOf } from "@/lib/seo";

const STATIC_PATHS = [
  { path: "", priority: 1, changeFrequency: "daily" as const },
  { path: "/daily-kakuro", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/practice", priority: 0.9, changeFrequency: "daily" as const },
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

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [];

  const localizedUrl = (path: string, locale: string) => {
    if (locale === routing.defaultLocale) return `${base}${path}`;
    return `${base}/${locale}${path}`;
  };

  const alternatesFor = (path: string) => ({
    languages: Object.fromEntries(
      routing.locales.map((locale) => [hreflangOf(locale), localizedUrl(path, locale)]),
    ),
  });

  for (const entry of STATIC_PATHS) {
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

  for (const article of allArticles) {
    const path = `/learn/${article.slug}`;
    for (const locale of routing.locales) {
      entries.push({
        url: localizedUrl(path, locale),
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: article.pillarSlug ? 0.7 : 0.65,
        alternates: alternatesFor(path),
      });
    }
  }

  return entries;
}
