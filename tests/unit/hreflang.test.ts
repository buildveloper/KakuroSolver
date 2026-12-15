import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n/routing";
import { alternatesFor, canonicalArticlePath, hreflangOf, localizedPath } from "@/lib/seo";
import { translatedLocalesFor } from "@/lib/articles-i18n";
import { pillarAlternates } from "@/lib/pillar-seo";

const STATIC_PATHS = [
  "/",
  "/daily-kakuro",
  "/practice",
  "/world",
  "/tools",
  "/kakuro-combinations",
  "/how-to-solve-kakuro",
  "/kakuro-techniques",
  "/learn",
  "/leaderboards",
  "/sponsor",
  "/contact",
  "/privacy",
  "/terms",
];

const root = process.cwd();

describe("hreflang reciprocity", () => {
  it("emits a self-canonical and every locale plus x-default for static paths", () => {
    for (const path of STATIC_PATHS) {
      for (const locale of locales) {
        const alternates = alternatesFor(path, locale);
        expect(alternates.canonical).toBe(localizedPath(path, locale));
        for (const code of locales) {
          expect(alternates.languages[hreflangOf(code)]).toBe(localizedPath(path, code));
        }
        expect(alternates.languages["x-default"]).toBe(localizedPath(path, "en"));
      }
    }
  });

  it("returns the same language cluster from every URL in the cluster", () => {
    for (const path of STATIC_PATHS) {
      const expected = alternatesFor(path, "en").languages;
      for (const locale of locales) {
        expect(alternatesFor(path, locale).languages).toEqual(expected);
      }
    }
  });

  it("narrows article clusters to translated locales plus x-default", async () => {
    const available = await translatedLocalesFor("two-cell-combinations");
    const alternates = alternatesFor("/learn/two-cell-combinations", "ja", available);

    for (const locale of locales) {
      if (available.includes(locale)) {
        expect(alternates.languages[hreflangOf(locale)]).toBe(
          localizedPath("/learn/two-cell-combinations", locale),
        );
      } else {
        expect(alternates.languages[hreflangOf(locale)]).toBeUndefined();
      }
    }
    expect(alternates.languages["x-default"]).toBe("/learn/two-cell-combinations");
  });

  it("uses the top-level URL as the canonical for the three pillar articles", () => {
    expect(canonicalArticlePath).toEqual({
      "kakuro-combinations": "/kakuro-combinations",
      "how-to-solve-kakuro": "/how-to-solve-kakuro",
      "kakuro-techniques": "/kakuro-techniques",
    });

    const articleView = readFileSync(
      join(root, "src", "components", "content", "ArticleView.tsx"),
      "utf8",
    );
    expect(articleView).toContain('canonicalArticlePath[slug] ?? `/learn/${slug}`');
    expect(articleView).toContain("alternatesFor(path, locale, available)");
  });

  it("keeps the comparison and combination articles on their /learn URL", async () => {
    // These two articles were rewritten for search. The rule for that work was
    // explicit: do not move the URL, the canonical or the hreflang set. This
    // pins all three so a future edit cannot drift them silently.
    for (const slug of ["kakuro-vs-sudoku", "four-cell-combinations"]) {
      const path = `/learn/${slug}`;
      expect(canonicalArticlePath[slug], `${slug} must not be canonicalised away`).toBeUndefined();

      const available = await translatedLocalesFor(slug);
      expect(available, `${slug} translation set`).toEqual([
        "en",
        "es",
        "fr",
        "de",
        "pt",
        "it",
        "nl",
        "ja",
        "ko",
        "zh-CN",
      ]);

      for (const locale of available) {
        const alternates = alternatesFor(path, locale, available);
        expect(alternates.canonical, `${slug}/${locale}`).toBe(localizedPath(path, locale));
        expect(Object.keys(alternates.languages).sort()).toEqual(
          [...available.map(hreflangOf), "x-default"].sort(),
        );
      }
    }
  });

  it("narrows top-level pillar alternates to translated locales", async () => {
    for (const slug of ["kakuro-combinations", "how-to-solve-kakuro", "kakuro-techniques"]) {
      const { available, translated, alternates } = await pillarAlternates(slug, "en");
      expect(translated, `${slug} English`).toBe(true);
      expect(alternates.canonical).toBe(`/${slug}`);
      expect(Object.keys(alternates.languages).sort()).toEqual(
        [...available.map(hreflangOf), "x-default"].sort(),
      );

      const untranslated = locales.find((locale) => !available.includes(locale));
      expect(untranslated, `${slug} should have an untranslated locale`).toBeTruthy();
      const other = await pillarAlternates(slug, untranslated!);
      expect(other.translated, `${slug}/${untranslated}`).toBe(false);
      expect(other.alternates.canonical).toBe(localizedPath(`/${slug}`, untranslated!));
      expect(other.alternates.languages[hreflangOf(untranslated!)]).toBeUndefined();
    }
  });

  it("adds x-default to the sitemap alternates and skips pillar duplicates", () => {
    const sitemap = readFileSync(join(root, "src", "app", "sitemap.ts"), "utf8");
    expect(sitemap).toContain('"x-default": localizedUrl(path, routing.defaultLocale)');
    expect(sitemap).toContain("if (canonicalArticlePath[article.slug]) continue;");
  });
});
