import { chromium } from "playwright";
import { allArticles } from "../../content/articles/index";

const BASE = process.env.BASE_URL ?? "http://localhost:3114";

// Language that makes a domain look like a shop or a business for sale.
const FLAGS = [
  "for sale",
  "buy now",
  "add to cart",
  "shipping",
  "book recommendations",
  "best kakuro books",
  "physical product",
];

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const paths = [
    "/",
    "/practice",
    "/world",
    "/tools",
    "/sponsor",
    "/contact",
    "/terms",
    "/privacy",
    "/learn",
    "/how-to-solve-kakuro",
    "/kakuro-combinations",
    "/kakuro-combinations/4",
    "/kakuro-combinations/4/10",
    "/kakuro-techniques",
    "/daily-kakuro",
    "/leaderboards",
    ...allArticles.map((a) => `/learn/${a.slug}`),
  ];

  let failures = 0;

  for (const path of paths) {
    const response = await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(700);
    const status = response?.status() ?? 0;
    const body = (await page.locator("body").innerText()).toLowerCase();
    const hits = FLAGS.filter((flag) => body.includes(flag));

    if (status !== 200 || hits.length > 0) {
      failures += 1;
      console.log(`${String(status).padEnd(4)} ${path.padEnd(40)} ${hits.join(", ") || "non-200"}`);
    }
  }

  console.log(`\nchecked ${paths.length} pages, ${failures} with problems`);
  await browser.close();
  if (failures > 0) process.exit(1);
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
