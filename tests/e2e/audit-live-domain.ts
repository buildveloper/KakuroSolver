import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "https://www.kakurosolver.com";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  for (const path of ["/", "/tools", "/practice", "/privacy", "/terms"]) {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1500);

    const title = await page.title();
    const forSale = await page
      .getByText(/This platform is for sale/i)
      .count();
    const bodyText = (await page.locator("body").innerText()).replace(/\s+/g, " ");

    console.log(`\n=== ${path} ===`);
    console.log("title:", title.slice(0, 70));
    console.log("FOR SALE banner present:", forSale > 0);
    // Anything that reads as "not selling a digital product".
    for (const phrase of [
      "for sale",
      "affiliate",
      "replace-with-affiliate-link",
      "contact",
      "email",
    ]) {
      if (bodyText.toLowerCase().includes(phrase)) {
        console.log(`  mentions "${phrase}"`);
      }
    }
  }

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: "test-results/live-home.png" });

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
