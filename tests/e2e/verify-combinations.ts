/**
 * Verifies the printable combination sheet, the CSV download, the solver link,
 * the print stylesheet, and the Japanese title/H1.
 *
 *   BASE_URL=http://localhost:3111 node --experimental-strip-types tests/e2e/verify-combinations.ts
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3111").replace(/\/$/, "");
const ORIGIN = "https://www.kakurosolver.com";

type Route = { path: string; rows: number; filename: string };

const routes: Route[] = [
  { path: "/kakuro-combinations/4", rows: 21, filename: "kakuro-4-cell-combinations.csv" },
  { path: "/kakuro-combinations/5", rows: 21, filename: "kakuro-5-cell-combinations.csv" },
  { path: "/learn/four-cell-combinations", rows: 21, filename: "kakuro-4-cell-combinations.csv" },
  { path: "/learn/five-cell-combinations", rows: 21, filename: "kakuro-5-cell-combinations.csv" },
];

async function main() {
  mkdirSync("test-results", { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });

  await page.addInitScript(() => {
    (window as unknown as { __printCalls: number }).__printCalls = 0;
    Object.defineProperty(window, "print", {
      configurable: true,
      value: () => {
        (window as unknown as { __printCalls: number }).__printCalls += 1;
      },
    });
  });

  for (const route of routes) {
    await page.goto(`${BASE}${route.path}`, { waitUntil: "networkidle", timeout: 45_000 });

    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    console.log(`\n${route.path}`);
    console.log(`  title (${title.length}): ${title}`);
    console.log(`  description (${description?.length ?? 0})`);
    console.log(`  canonical: ${canonical}`);
    if (title.length > 60) throw new Error(`${route.path}: title ${title.length} > 60`);
    if ((description?.length ?? 0) > 155) {
      throw new Error(`${route.path}: description ${description?.length} > 155`);
    }
    if (!canonical?.startsWith(ORIGIN)) throw new Error(`${route.path}: canonical ${canonical}`);

    const sheet = page.locator("#print-cheat-sheet");
    if ((await sheet.count()) !== 1) throw new Error(`${route.path}: missing cheat sheet`);
    const rows = await sheet.locator("tbody tr").count();
    if (rows !== route.rows) throw new Error(`${route.path}: ${rows} rows, expected ${route.rows}`);
    console.log(`  cheat-sheet rows: ${rows}`);

    const solverLink = sheet.locator('a[href="/"]');
    if ((await solverLink.count()) < 1) throw new Error(`${route.path}: no solver link`);

    const printButton = sheet.getByRole("button", { name: /print/i });
    if ((await printButton.count()) !== 1) throw new Error(`${route.path}: no print button`);
    await printButton.click();
    const printCalls = await page.evaluate(
      () => (window as unknown as { __printCalls: number }).__printCalls,
    );
    if (printCalls !== 1) throw new Error(`${route.path}: print() calls = ${printCalls}`);

    const downloadPromise = page.waitForEvent("download");
    await sheet.getByRole("button", { name: /csv/i }).click();
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    if (filename !== route.filename) {
      throw new Error(`${route.path}: download ${filename}, expected ${route.filename}`);
    }
    console.log(`  download: ${filename}`);

    await page.emulateMedia({ media: "print" });
    const printState = await page.evaluate(() => {
      const header = document.querySelector("header");
      const section = document.querySelector("#print-cheat-sheet");
      const styleOf = (element: Element | null) =>
        element ? getComputedStyle(element).visibility : "missing";
      return {
        header: styleOf(header),
        sheet: styleOf(section),
        position: section ? getComputedStyle(section).position : "missing",
      };
    });
    if (printState.header !== "hidden" || printState.sheet !== "visible") {
      throw new Error(`${route.path}: print media ${JSON.stringify(printState)}`);
    }
    await page.screenshot({
      path: `test-results/print-${route.path.replaceAll("/", "-").replace(/^-/, "")}.png`,
      fullPage: true,
    });
    await page.emulateMedia({ media: "screen" });
    console.log(`  print media: header hidden, sheet visible (${printState.position})`);
  }

  await page.goto(`${BASE}/ja`, { waitUntil: "networkidle", timeout: 45_000 });
  const jaTitle = await page.title();
  const jaH1 = (await page.locator("h1").first().textContent())?.trim() ?? "";
  console.log(`\n/ja\n  title: ${jaTitle}\n  h1: ${jaH1}`);
  if (!jaTitle.includes("かるくそるばー")) throw new Error(`/ja title missing かるくそるばー`);
  if (!jaH1.includes("かるくそるばー")) throw new Error(`/ja h1 missing かるくそるばー`);

  await browser.close();
  console.log("\nall combination and Japanese checks passed");
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
