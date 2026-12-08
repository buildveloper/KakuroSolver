/**
 * Checks the rewritten comparison article on phone-sized viewports.
 *
 * The article now opens with a 3-column table. The rule for that change was
 * "no horizontal scroll", which means two things have to hold: the document
 * must not scroll sideways, and the table's own overflow wrapper must not need
 * to (a table you have to scroll inside is still a table you cannot read).
 *
 *   BASE_URL=http://localhost:3111 npx tsx tests/e2e/verify-vs-article.ts
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const PATH = "/learn/kakuro-vs-sudoku";
const VIEWPORTS = [
  { name: "phone-small", width: 320, height: 568 },
  { name: "mobile", width: 375, height: 667 },
  { name: "phone-large", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
];

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({
        viewport: { width: viewport.width, height: viewport.height },
        hasTouch: true,
        isMobile: true,
      });
      const label = `${viewport.name} ${viewport.width}x${viewport.height}`;
      try {
        const response = await page.goto(`${BASE}${PATH}`, { waitUntil: "networkidle" });
        assert.equal(response?.status(), 200, `${label}: status`);

        const table = page.locator(".prose-content table").first();
        assert.equal(await table.count(), 1, `${label}: comparison table missing`);

        const rows = await page.locator(".prose-content table tbody tr").count();
        assert.equal(rows, 5, `${label}: expected 5 comparison rows, found ${rows}`);

        const headings = await page.locator(".prose-content h2").allTextContents();
        assert.ok(
          headings.some((heading) => /start with/i.test(heading)),
          `${label}: "which should you start with" section missing`,
        );

        // The rule that matters: no sideways scrolling anywhere.
        const documentOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        assert.equal(documentOverflow, false, `${label}: document scrolls horizontally`);

        const tableOverflow = await page.evaluate(() => {
          const element = document.querySelector(".prose-content table") as HTMLElement | null;
          if (!element) return null;
          return {
            scroll: element.scrollWidth,
            client: element.clientWidth,
          };
        });
        assert.ok(tableOverflow, `${label}: table not measurable`);
        assert.ok(
          tableOverflow.scroll <= tableOverflow.client + 1,
          `${label}: table needs horizontal scrolling (${tableOverflow.scroll} > ${tableOverflow.client})`,
        );

        // The section must actually link to the solver and the tables hub.
        const links = await page
          .locator(".prose-content a")
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
        assert.ok(links.includes("/kakuro-combinations"), `${label}: no link to /kakuro-combinations`);

        const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
        assert.ok(
          canonical?.endsWith(PATH),
          `${label}: canonical moved to ${canonical}`,
        );

        const alternates = await page
          .locator('link[rel="alternate"][hreflang]')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("hreflang")));
        assert.ok(alternates.includes("ja"), `${label}: hreflang set changed`);

        const robots = (await page.locator('meta[name="robots"]').getAttribute("content")) ?? "";
        assert.ok(!robots.includes("noindex"), `${label}: page is noindex`);

        console.log(`PASS ${label}: table fits, no horizontal scroll, canonical and hreflang intact`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log("\nComparison article fits every phone viewport.");
}

main().catch((error) => {
  console.error(`FAIL: ${(error as Error).message}`);
  process.exit(1);
});
