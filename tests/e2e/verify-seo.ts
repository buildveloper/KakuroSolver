import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const slug = "kakuro-hidden-single";
  await page.goto(`${BASE}/learn/${slug}`, { waitUntil: "networkidle" });

  console.log("TITLE:", await page.title());
  const meta = await page.locator('meta[name="description"]').getAttribute("content");
  console.log("META:", meta);
  console.log("META LEN:", meta?.length);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  console.log("CANONICAL:", canonical);

  const h1s = await page.locator("h1").count();
  const h1 = await page.locator("h1").first().textContent();
  console.log("H1 COUNT:", h1s, "| H1:", h1?.trim());

  const h2s = await page.locator("h2").count();
  console.log("H2 COUNT:", h2s);

  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const types = schemas.flatMap((raw) => {
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list.map((item) => item["@type"]);
    } catch {
      return [];
    }
  });
  console.log("SCHEMA TYPES:", [...new Set(types)].join(", "));

  const faqSchema = schemas.some((raw) => raw.includes('"FAQPage"'));
  const howToSchema = schemas.some((raw) => raw.includes('"HowTo"'));
  console.log("FAQ schema:", faqSchema, "| HowTo schema:", howToSchema);

  const internalLinks = await page
    .locator('nav[aria-labelledby="related-reading"] a')
    .count();
  console.log("Internal links block:", internalLinks);

  const callouts = await page.locator("aside").count();
  console.log("Callouts:", callouts);

  const banner = page.getByRole("region", { name: "Sale notice" });
  console.log("Sale banner:", await banner.isVisible());

  await page.screenshot({ path: "test-results/article-seo.png", fullPage: false });

  // Verify a renamed slug resolves and the old one 404s.
  const renamed = await page.goto(`${BASE}/learn/two-cell-combinations`);
  console.log("Renamed slug status:", renamed?.status());

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
