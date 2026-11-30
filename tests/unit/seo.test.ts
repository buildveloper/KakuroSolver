import { describe, expect, it } from "vitest";
import { allArticles } from "@content/articles";

/**
 * On-page SEO gate for blog articles. Encodes the house standard so a new
 * article cannot ship without title, meta, slug and structure compliance.
 */
function stripMd(text: string): string {
  return text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/`/g, "");
}

describe("blog on-page SEO", () => {
  it("uses slugs of at most 4 hyphenated words, lowercase", () => {
    for (const article of allArticles) {
      expect(article.slug, `${article.slug} must be lowercase-hyphenated`).toMatch(
        /^[a-z0-9]+(-[a-z0-9]+)*$/,
      );
      const words = article.slug.split("-").length;
      expect(words, `${article.slug} has ${words} words`).toBeLessThanOrEqual(4);
      expect(article.slug.length, `${article.slug} is ${article.slug.length} chars`).toBeLessThanOrEqual(
        60,
      );
    }
  });

  it("has exactly one H1-visible title and no H1 in the body", () => {
    for (const article of allArticles) {
      expect(article.title.trim().length).toBeGreaterThan(0);
      // The H1 is rendered from metadata, so the body must not contain one.
      expect(/^# /m.test(article.body), `${article.slug} body has an H1`).toBe(false);
    }
  });

  it("never skips a heading level", () => {
    for (const article of allArticles) {
      const levels = [...article.body.matchAll(/^(#{2,4}) /gm)].map((m) => m[1].length);
      let previous = 1;
      for (const level of levels) {
        expect(
          level,
          `${article.slug} jumps from H${previous} to H${level}`,
        ).toBeLessThanOrEqual(previous + 1);
        previous = level;
      }
    }
  });

  it("answers the query in the first 100 words", () => {
    for (const article of allArticles) {
      const opening = article.body.trim().split(/\s+/).slice(0, 100).join(" ");
      const keywordWords = article.primaryKeyword.toLowerCase().split(/\s+/);
      const hasKeyword = keywordWords.some((word) =>
        opening.toLowerCase().includes(word),
      );
      expect(hasKeyword, `${article.slug} opening lacks its keyword`).toBe(true);
    }
  });

  it("avoids generic AI-style openings", () => {
    const banned = [
      "in today's fast-paced",
      "in the ever-evolving",
      "welcome to",
      "let's dive in",
      "in this article, we will",
      "are you looking for",
      "introduction:",
    ];
    for (const article of allArticles) {
      const opening = stripMd(article.body.trim().slice(0, 400)).toLowerCase();
      for (const phrase of banned) {
        expect(opening, `${article.slug} opens with "${phrase}"`).not.toContain(phrase);
      }
    }
  });

  it("keeps paragraphs short", () => {
    for (const article of allArticles) {
      const paragraphs = article.body
        .split(/\n\n+/)
        .filter((block) => {
          const trimmed = block.trim();
          if (!trimmed) return false;
          if (/^[#|:\-*>\d]/.test(trimmed)) return false;
          return trimmed.length > 40;
        });

      for (const paragraph of paragraphs) {
        const sentences = paragraph.split(/[.!?]\s+/).filter((s) => s.trim().length > 0).length;
        expect(
          sentences,
          `${article.slug} has a ${sentences}-sentence paragraph: "${paragraph.slice(0, 60)}..."`,
        ).toBeLessThanOrEqual(5);
      }
    }
  });

  it("provides multiple H2 subtopics", () => {
    for (const article of allArticles) {
      const h2s = [...article.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      expect(h2s.length, `${article.slug} has ${h2s.length} H2s`).toBeGreaterThanOrEqual(4);
      for (const heading of h2s) {
        expect(heading.length, `${article.slug}: empty heading`).toBeGreaterThan(8);
      }
    }
  });

  it("has distinct H1 and title tag", () => {
    for (const article of allArticles) {
      if (!article.titleTag) continue;
      expect(
        article.titleTag.toLowerCase(),
        `${article.slug} title tag duplicates the H1`,
      ).not.toBe(article.title.toLowerCase());
    }
  });
});
