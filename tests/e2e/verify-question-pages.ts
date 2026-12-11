/**
 * Question-page metadata, hreflang and mobile layout checks.
 *
 *   node --experimental-strip-types tests/e2e/verify-question-pages.ts
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3111";
const ORIGIN = "https://www.kakurosolver.com";

type Parsed = {
  title: string;
  description: string;
  canonical: string;
  hreflang: { code: string; href: string }[];
  robots: string;
  html: string;
};

function parse(html: string): Parsed {
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
  const description =
    /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? "";
  const robots = /<meta name="robots" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const hreflang = [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hrefLang="([^"]+)"[^>]*href="([^"]+)"/g)].map(
    (match) => ({ code: match[1], href: match[2] }),
  );
  return { title, description, canonical, hreflang, robots, html };
}

async function get(path: string): Promise<Parsed> {
  const response = await fetch(`${BASE_URL}${path}`);
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  return parse(await response.text());
}

function localPath(absolute: string): string {
  const url = new URL(absolute);
  assert.equal(url.origin, ORIGIN, `${absolute}: unexpected origin`);
  return url.pathname;
}

const TRANSLATED = ["en", "es", "fr", "de", "pt", "it", "nl", "ja", "ko", "zh-CN"];
const HREFLANG: Record<string, string> = {
  en: "en",
  es: "es",
  fr: "fr",
  de: "de",
  pt: "pt",
  it: "it",
  nl: "nl",
  ja: "ja",
  ko: "ko",
  "zh-CN": "zh-Hans",
};

async function checkCluster(path: string) {
  const expectedLinks = new Map(
    TRANSLATED.map((locale) => [
      HREFLANG[locale],
      `${ORIGIN}${locale === "en" ? path : `/${locale}${path}`}`,
    ]),
  );
  expectedLinks.set("x-default", `${ORIGIN}${path}`);

  for (const locale of TRANSLATED) {
    const local = locale === "en" ? path : `/${locale}${path}`;
    const page = await get(local);
    assert.equal(page.canonical, `${ORIGIN}${local}`, `${local}: canonical`);
    assert.match(page.robots, /^(index, follow|)$/, `${local}: should be indexable`);

    const links = new Map(page.hreflang.map((item) => [item.code, item.href]));
    assert.deepEqual(
      [...links.keys()].sort(),
      [...expectedLinks.keys()].sort(),
      `${local}: hreflang set`,
    );
    for (const [code, href] of expectedLinks) {
      assert.equal(links.get(code), href, `${local}: hreflang ${code}`);
    }
  }
}

async function main() {
  // 1. Metadata and the direct answer.
  const vs = await get("/learn/kakuro-vs-sudoku");
  assert.equal(
    vs.title,
    "Kakuro vs Sudoku: Is Kakuro Harder? | Kakuro Solver",
    "vs-Sudoku title",
  );
  assert.ok(vs.description.includes("Kakuro vs Sudoku"), "vs description: comparison phrase");
  assert.ok(vs.description.includes("is Kakuro harder"), "vs description: question");
  assert.equal(
    vs.canonical,
    `${ORIGIN}/learn/kakuro-vs-sudoku`,
    "vs-Sudoku canonical",
  );
  assert.ok(
    vs.html.includes("**Short answer") === false &&
      vs.html.includes("Short answer: it depends."),
    "vs-Sudoku direct answer should be rendered",
  );

  const rules = await get("/learn/kakuro-rules");
  assert.equal(rules.title, "What Is Kakuro? The Rules Explained | Kakuro Solver");
  assert.ok(rules.html.includes("What Is Kakuro? Rules and Terminology, Explained Plainly"));
  assert.ok(rules.html.includes("Kakuro is a grid puzzle"));

  const history = await get("/learn/history-of-kakuro");
  assert.ok(history.html.includes("Kakuro is a grid puzzle"));
  assert.ok(history.html.includes("rules page"));

  // 2. FAQPage must describe only visible questions.
  const faqSchema = [...vs.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => {
      try {
        return JSON.parse(match[1]);
      } catch {
        return null;
      }
    })
    .flat()
    .find((data) => data?.["@type"] === "FAQPage");
  assert.ok(faqSchema, "vs-Sudoku FAQPage schema missing");
  for (const question of faqSchema.mainEntity ?? []) {
    assert.ok(
      vs.html.includes(question.name),
      `FAQPage question is not visible: ${question.name}`,
    );
  }

  const howTo = await get("/how-to-solve-kakuro");
  const howToSchema = [...howTo.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => {
      try {
        return JSON.parse(match[1]);
      } catch {
        return null;
      }
    })
    .flat()
    .find((data) => data?.["@type"] === "HowTo");
  assert.ok(howToSchema, "how-to HowTo schema missing");
  assert.equal(howToSchema.step?.length, 5, "how-to should publish five HowTo steps");
  assert.ok(
    howToSchema.step[0].text.includes("Read every printed clue"),
    "HowTo first step should match the visible answer",
  );

  // 3. Hreflang reciprocity for the two rewritten pages.
  await checkCluster("/learn/kakuro-vs-sudoku");
  await checkCluster("/how-to-solve-kakuro");

  // 4. An untranslated pillar locale must be noindex and absent from hreflang.
  const ru = await get("/ru/how-to-solve-kakuro");
  assert.match(ru.robots, /noindex/, "ru/how-to-solve-kakuro should be noindex");
  assert.equal(
    ru.hreflang.some((item) => item.code === "ru"),
    false,
    "ru must not appear in its own hreflang set",
  );
  assert.ok(ru.hreflang.length < 24, "untranslated locale should not advertise all 24");

  // 5. Translated how-to titles/H1s use the local search phrase.
  const howToPhrases: Record<string, string> = {
    es: "Cómo resolver Kakuro",
    fr: "Comment résoudre le Kakuro",
    de: "Kakuro lösen",
    pt: "Como resolver Kakuro",
    it: "Come risolvere il Kakuro",
    nl: "Hoe Kakuro oplossen",
    ja: "カックロの解き方",
    ko: "카쿠로 푸는 법",
    "zh-CN": "Kakuro 怎么解",
  };
  for (const [locale, phrase] of Object.entries(howToPhrases)) {
    const page = await get(`/${locale}/how-to-solve-kakuro`);
    assert.ok(page.title.includes(phrase), `${locale}: title lacks "${phrase}"`);
    assert.ok(page.description.includes(phrase), `${locale}: description lacks "${phrase}"`);
    assert.ok(page.html.includes(`<h1`), `${locale}: missing H1`);
    assert.ok(page.html.includes(phrase), `${locale}: rendered page lacks "${phrase}"`);
  }

  // 6. Mobile rendering at 375px.
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    });
    const page = await context.newPage();

    await page.goto(`${BASE_URL}/nl/how-to-solve-kakuro`, { waitUntil: "networkidle" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      0,
      "nl how-to: horizontal overflow at 375",
    );
    assert.ok(
      (await page.locator("h2").first().innerText()).includes("Kakuro oplossen in vijf stappen"),
      "nl how-to: five-step heading",
    );
    assert.equal(await page.locator(".prose-content table tr").count(), 3, "nl how-to: example rows");

    await page.goto(`${BASE_URL}/learn/kakuro-vs-sudoku`, { waitUntil: "networkidle" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      0,
      "vs-Sudoku: horizontal overflow at 375",
    );
    assert.ok(
      (await page.locator(".prose-content p").first().innerText()).startsWith("Short answer:"),
      "vs-Sudoku: direct answer should be first",
    );
    assert.equal(await page.locator(".prose-content table tr").count(), 6, "vs-Sudoku: table rows");

    await context.close();
  } finally {
    await browser.close();
  }

  console.log("ok question pages");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
