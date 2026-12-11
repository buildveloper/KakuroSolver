import { alternatesFor, canonicalArticlePath } from "@/lib/seo";
import { translatedLocalesFor } from "@/lib/articles-i18n";

/**
 * Metadata for the three pillar articles that render at both `/learn/<slug>`
 * and a top-level URL. The top-level URL is canonical, but only the locales
 * with real translated prose may appear in hreflang or be indexable; the rest
 * serve the English body and must stay noindex.
 */
export async function pillarAlternates(slug: string, locale: string) {
  const available = await translatedLocalesFor(slug);
  const translated = locale === "en" || available.includes(locale);
  const path = canonicalArticlePath[slug] ?? `/learn/${slug}`;

  return {
    available,
    translated,
    alternates: alternatesFor(path, locale, available),
  };
}
