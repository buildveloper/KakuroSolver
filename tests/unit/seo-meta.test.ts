import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { articleSeo } from "@content/articles/seo";
import { canonicalOrigin } from "@/lib/seo";

const root = process.cwd();
const load = (locale: string) =>
  JSON.parse(readFileSync(join(root, "messages", locale, "common.json"), "utf8")) as {
    seo: Record<string, string>;
    combinationsPage: Record<string, string>;
  };

const en = load("en");
const ja = load("ja");
const pt = load("pt");
const nl = load("nl");

const targets = [
  { url: "/", title: en.seo.solverTitle, description: en.seo.solverDescription, keyword: "Kakuro Solver" },
  { url: "/kakuro-combinations", title: en.seo.combinationsTitle + " | Kakuro Solver", description: en.seo.combinationsDescription, keyword: "Kakuro Combinations" },
  { url: "/learn/two-cell-combinations", title: articleSeo["two-cell-combinations"].titleTag + " | Kakuro Solver", description: articleSeo["two-cell-combinations"].metaDescription, keyword: "Kakuro 2-Cell" },
  { url: "/learn/three-cell-combinations", title: articleSeo["three-cell-combinations"].titleTag + " | Kakuro Solver", description: articleSeo["three-cell-combinations"].metaDescription, keyword: "Kakuro 3-Cell" },
  { url: "/kakuro-combinations/3", title: en.combinationsPage.lengthTitle.replace("{length}", "3") + " | Kakuro Solver", description: en.combinationsPage.lengthDescription.replace("{length}", "3"), keyword: "Kakuro 3-Cell" },
  { url: "/learn/four-cell-combinations", title: articleSeo["four-cell-combinations"].titleTag + " | Kakuro Solver", description: articleSeo["four-cell-combinations"].metaDescription, keyword: "Kakuro 4-Cell" },
  { url: "/learn/five-cell-combinations", title: articleSeo["five-cell-combinations"].titleTag + " | Kakuro Solver", description: articleSeo["five-cell-combinations"].metaDescription, keyword: "Kakuro 5-Cell" },
  { url: "/kakuro-combinations/3/8", title: en.combinationsPage.sumTitle.replace("{length}", "3").replace("{sum}", "8") + " | Kakuro Solver", description: "Valid digit sets for a 3-cell Kakuro run totalling 8 (2 total), plus the digits forced and ruled out.", keyword: "Kakuro" },
  { url: "/learn/kakuro-vs-sudoku", title: articleSeo["kakuro-vs-sudoku"].titleTag + " | Kakuro Solver", description: articleSeo["kakuro-vs-sudoku"].metaDescription, keyword: "Kakuro vs Sudoku" },
  { url: "/learn/kakuro-beginner-mistakes", title: articleSeo["kakuro-beginner-mistakes"].titleTag + " | Kakuro Solver", description: articleSeo["kakuro-beginner-mistakes"].metaDescription, keyword: "Kakuro Beginner" },
  { url: "/ja", title: ja.seo.solverTitle, description: ja.seo.solverDescription, keyword: "かるくそるばー" },
  { url: "/pt/kakuro-techniques", title: pt.seo.techniquesTitle + " | Kakuro Solver", description: pt.seo.techniquesDescription, keyword: "Técnicas de Kakuro" },
  { url: "/nl", title: nl.seo.solverTitle, description: nl.seo.solverDescription, keyword: "Kakuro-oplosser" },
];

describe("targeted SEO metadata", () => {
  it("keeps every title within 60 characters including the brand template", () => {
    for (const target of targets) {
      expect(target.title.length, `${target.url}: ${target.title}`).toBeLessThanOrEqual(60);
    }
  });

  it("keeps every description within 155 characters", () => {
    for (const target of targets) {
      expect(target.description.length, `${target.url}: ${target.description}`).toBeLessThanOrEqual(155);
    }
  });

  it("puts the primary keyword at the start of every targeted title", () => {
    for (const target of targets) {
      expect(target.title.startsWith(target.keyword), `${target.url}: ${target.title}`).toBe(true);
    }
  });

  it("never repeats the brand in a rendered title", () => {
    for (const target of targets) {
      const matches = target.title.match(/Kakuro Solver/g) ?? [];
      expect(matches.length, `${target.url}: ${target.title}`).toBeLessThanOrEqual(1);
    }
  });

  it("keeps every title and description unique", () => {
    expect(new Set(targets.map((target) => target.title)).size).toBe(targets.length);
    expect(new Set(targets.map((target) => target.description)).size).toBe(targets.length);
  });

  it("uses count-neutral grammar for the combination-sum description", () => {
    expect(en.combinationsPage.sumDescription).toContain("{count}");
    expect(en.combinationsPage.sumDescription).toContain("{length}");
    expect(en.combinationsPage.sumDescription).toContain("{sum}");
    expect(en.combinationsPage.sumDescription).not.toContain("(s)");
  });

  it("normalises the apex and http hosts to https://www.kakurosolver.com", () => {
    expect(canonicalOrigin("https://kakurosolver.com")).toBe("https://www.kakurosolver.com");
    expect(canonicalOrigin("http://kakurosolver.com/")).toBe("https://www.kakurosolver.com");
    expect(canonicalOrigin("https://www.kakurosolver.com/")).toBe("https://www.kakurosolver.com");
    expect(canonicalOrigin("http://localhost:3000")).toBe("http://localhost:3000");
  });

  it("uses an absolute homepage title so the brand is not appended twice", () => {
    const page = readFileSync(join(root, "src", "app", "[locale]", "page.tsx"), "utf8");
    expect(page).toContain('title: { absolute: t("solverTitle") }');
  });
});
