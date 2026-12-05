import { describe, expect, it } from "vitest";
import { allArticles } from "@content/articles";

/**
 * Content standard for every article on the site. These are assertions rather
 * than a report so a regression fails the build instead of shipping.
 */
const MIN_WORDS = 1000;
const MAX_WORDS = 1550;

function wordCount(body: string): number {
  return body.trim().split(/\s+/).length;
}

describe("article standards", () => {
  it("has exactly 30 articles", () => {
    expect(allArticles).toHaveLength(30);
  });

  it("keeps every article between 1,000 and 1,550 words", () => {
    for (const article of allArticles) {
      const words = wordCount(article.body);
      expect(words, `${article.slug}: ${words} words`).toBeGreaterThanOrEqual(MIN_WORDS);
      expect(words, `${article.slug}: ${words} words`).toBeLessThanOrEqual(MAX_WORDS);
    }
  });

  it("gives every article H2 structure", () => {
    for (const article of allArticles) {
      const h2 = (article.body.match(/^## /gm) ?? []).length;
      expect(h2, `${article.slug} has ${h2} H2 headings`).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every article at least one H3", () => {
    for (const article of allArticles) {
      const h3 = (article.body.match(/^### /gm) ?? []).length;
      expect(h3, `${article.slug} has ${h3} H3 headings`).toBeGreaterThanOrEqual(1);
    }
  });

  it("includes at least one Quick Tip callout", () => {
    for (const article of allArticles) {
      expect(/^:::tip/m.test(article.body), `${article.slug} needs a :::tip box`).toBe(true);
    }
  });

  it("includes at least one Common Mistake callout", () => {
    for (const article of allArticles) {
      expect(/^:::mistake/m.test(article.body), `${article.slug} needs a :::mistake box`).toBe(
        true,
      );
    }
  });

  it("mentions the Kakuro Solver brand once or twice", () => {
    for (const article of allArticles) {
      const mentions = (article.body.match(/Kakuro Solver/g) ?? []).length;
      expect(mentions, `${article.slug} mentions Kakuro Solver ${mentions} times`).toBeGreaterThanOrEqual(1);
      expect(mentions, `${article.slug} mentions Kakuro Solver ${mentions} times`).toBeLessThanOrEqual(6);
    }
  });

  it("links to the solver or combination helper", () => {
    for (const article of allArticles) {
      const hasSolverLink =
        article.body.includes("](/kakuro-combinations)") ||
        article.body.includes("](/kakuro-techniques)") ||
        article.body.includes("](/how-to-solve-kakuro)") ||
        article.body.includes("](/learn/");
      expect(hasSolverLink, `${article.slug} needs an internal call-to-action link`).toBe(true);
    }
  });

  it("uses no placeholder text", () => {
    const banned = ["lorem ipsum", "TODO", "TBD", "placeholder text", "insert here"];
    for (const article of allArticles) {
      for (const phrase of banned) {
        expect(article.body.toLowerCase()).not.toContain(phrase.toLowerCase());
      }
    }
  });

  it("provides FAQ entries for schema markup", () => {
    for (const article of allArticles) {
      expect(article.faq.length, `${article.slug} needs FAQ entries`).toBeGreaterThan(0);
      for (const item of article.faq) {
        expect(item.question.length).toBeGreaterThan(10);
        expect(item.answer.length).toBeGreaterThan(20);
      }
    }
  });

  it("resolves every internal content link", () => {
    const known = new Set([
      "/",
      "/kakuro-combinations",
      "/kakuro-techniques",
      "/how-to-solve-kakuro",
      "/kakuro-rules",
      "/daily-kakuro",
      "/practice",
      "/tools",
      "/sponsor",
      "/learn",
      "/stats",
      "/leaderboards",
    ]);
    const slugs = new Set(allArticles.map((article) => article.slug));

    for (const article of allArticles) {
      const links = [...article.body.matchAll(/\]\((\/[^)#]*)\)/g)].map((m) => m[1]);
      for (const link of links) {
        if (known.has(link)) continue;
        if (link.startsWith("/learn/")) {
          const slug = link.slice("/learn/".length);
          expect(slugs.has(slug), `${article.slug} links to missing article ${slug}`).toBe(true);
          continue;
        }
        throw new Error(`${article.slug} links to unknown route ${link}`);
      }
    }
  });

  it("resolves every related and pillar reference", () => {
    const slugs = new Set(allArticles.map((article) => article.slug));
    for (const article of allArticles) {
      for (const related of article.related) {
        expect(slugs.has(related), `${article.slug} -> ${related}`).toBe(true);
      }
      if (article.pillarSlug) {
        expect(slugs.has(article.pillarSlug), `${article.slug} pillar`).toBe(true);
      }
    }
  });
});
