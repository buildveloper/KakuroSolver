import { describe, expect, it } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n/routing";

const root = process.cwd();
const sourcePath = join(root, "scripts", "i18n", "articles-en.json");
const outDir = join(root, "content", "articles", "i18n");

type Translated = {
  slug: string;
  title: string;
  description: string;
  titleTag: string;
  metaDescription: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
};

const source = JSON.parse(readFileSync(sourcePath, "utf8")) as {
  slug: string;
  title: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
}[];
const bySlug = new Map(source.map((article) => [article.slug, article]));

function loadLocale(locale: string): Record<string, Translated> | null {
  const path = join(outDir, `${locale}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as Record<string, Translated>;
}

const available = readdirSync(outDir)
  .filter((name) => name.endsWith(".json"))
  .map((name) => name.replace(/\.json$/, ""))
  .filter((locale) => locales.includes(locale as never));

describe("translated articles", () => {
  it("only emits locales that are actually configured", () => {
    for (const locale of available) {
      expect(locales, `${locale}.json exists but is not a configured locale`).toContain(locale);
    }
  });

  it("never emits an entry for an unknown slug", () => {
    for (const locale of available) {
      const file = loadLocale(locale) ?? {};
      for (const slug of Object.keys(file)) {
        expect(bySlug.has(slug), `${locale}: unknown slug "${slug}"`).toBe(true);
      }
    }
  });

  /**
   * The runtime treats any entry as a full translation, so a partially
   * translated article would surface English prose as if it were localised.
   */
  it("has no partially translated article", () => {
    for (const locale of available) {
      const file = loadLocale(locale) ?? {};
      for (const [slug, article] of Object.entries(file)) {
        const english = bySlug.get(slug)!;
        const englishBlocks = english.body.split(/\n\n+/).filter((b) => b.trim()).length;
        const blocks = article.body.split(/\n\n+/).filter((b) => b.trim()).length;
        expect(blocks, `${locale}/${slug}: ${blocks} blocks vs ${englishBlocks} in English`).toBe(
          englishBlocks,
        );
        expect(article.faq.length, `${locale}/${slug}: FAQ count`).toBe(english.faq.length);
        expect(article.internalLinks.length, `${locale}/${slug}: link count`).toBe(
          english.internalLinks.length,
        );
      }
    }
  });

  it("preserves markdown structure within each article", () => {
    for (const locale of available) {
      const file = loadLocale(locale) ?? {};
      for (const [slug, article] of Object.entries(file)) {
        const english = bySlug.get(slug)!;

        const h2 = (body: string) => (body.match(/^## /gm) ?? []).length;
        expect(h2(article.body), `${locale}/${slug}: H2 count`).toBe(h2(english.body));

        // Table rows must survive: a dropped pipe breaks the rendered table.
        const tableRows = (body: string) => (body.match(/^\|/gm) ?? []).length;
        expect(tableRows(article.body), `${locale}/${slug}: table row count`).toBe(
          tableRows(english.body),
        );
      }
    }
  });

  it("does not leave titles in English", () => {
    for (const locale of available) {
      const file = loadLocale(locale) ?? {};
      const untranslated = Object.entries(file)
        .filter(([slug, article]) => article.title === bySlug.get(slug)!.title)
        .map(([slug]) => slug);
      expect(
        untranslated,
        `${locale} kept these titles in English: ${untranslated.slice(0, 5).join(", ")}`,
      ).toEqual([]);
    }
  });
});
