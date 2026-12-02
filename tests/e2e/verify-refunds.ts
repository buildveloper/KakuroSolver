import { chromium } from "playwright";

const BASE = "http://localhost:3111";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(`${BASE}/refunds`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);

  console.log("refunds h1:", (await page.locator("h1").first().textContent())?.trim());
  console.log("word count:", (await page.locator("article, main").first().innerText()).split(/\s+/).length);
  console.log("mailto links:", await page.locator('a[href^="mailto:kakurosolver@gmail.com"]').count());
  await page.screenshot({ path: "test-results/refunds.png", fullPage: true });

  // Footer link must work from another page and keep locale prefix off by default.
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  const footerRefund = page.locator('footer a[href$="/refunds"]');
  console.log("footer refund link:", await footerRefund.count(), "| href:", await footerRefund.first().getAttribute("href"));

  // Pricing page must carry the refund disclosure.
  await page.goto(`${BASE}/pricing`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  const body = await page.locator("body").innerText();
  console.log("pricing mentions refund policy:", /refund policy/i.test(body));
  console.log("pricing mentions merchant of record:", /merchant of record/i.test(body));
  await page.screenshot({ path: "test-results/pricing-refund-link.png", fullPage: true });

  // Locale variant.
  await page.goto(`${BASE}/es/refunds`, { waitUntil: "domcontentloaded" });
  console.log("es/refunds status ok:", (await page.locator("h1").count()) > 0);

  console.log("\npage errors:", errors.length);
  for (const e of errors.slice(0, 3)) console.log("  -", e.slice(0, 120));

  await browser.close();
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
