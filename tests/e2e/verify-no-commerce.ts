import { chromium } from "playwright";

const BASE = "http://localhost:3114";
const PAGES = [
  "/",
  "/tools",
  "/practice",
  "/how-to-solve-kakuro",
  "/learn",
  "/learn/choosing-kakuro-puzzles",
  "/learn/printable-kakuro-puzzles",
  "/kakuro-combinations",
  "/terms",
  "/contact",
];

// Words that make a domain look like it sells physical goods or a business.
// "large-print edition" is deliberately absent: it describes an accessibility
// format, not a listing. "print edition" is anchored so that "large-print
// editions" does not match it.
const FLAGS = [
  "for sale",
  "platform is for sale",
  "buy now",
  "add to cart",
  "shipping",
  "book recommendations",
];

const PRINT_EDITION = /\bprint edition\b/;

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    const body = (await page.locator("body").innerText()).toLowerCase();
    const hits = FLAGS.filter((flag) => body.includes(flag));
    if (PRINT_EDITION.test(body)) hits.push("print edition (standalone)");
    const status = hits.length === 0 ? "clean" : `FLAGS: ${hits.join(", ")}`;
    console.log(`${path.padEnd(34)} ${status}`);
  }

  // The renamed article must render and keep its heading structure.
  await page.goto(`${BASE}/learn/choosing-kakuro-puzzles`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  const h1 = await page.locator("h1").first().textContent();
  const h2s = await page.locator("h2").count();
  const words = (await page.locator("article").first().innerText()).split(/\s+/).length;
  console.log(`\narticle h1: ${h1}`);
  console.log(`article h2 count: ${h2s} | words: ${words}`);
  await page.screenshot({ path: "test-results/choosing-puzzles.png", fullPage: true });

  // /learn must no longer show a books category.
  await page.goto(`${BASE}/learn`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  const learnText = await page.locator("body").innerText();
  console.log("learn still says 'Tools & books':", /Tools & books/i.test(learnText));

  await browser.close();
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
