import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404")) errors.push(msg.text());
  });

  await page.goto(`${BASE}/learn/kakuro-hidden-single`, { waitUntil: "networkidle" });

  const callouts = await page.locator("aside").count();
  console.log("Callout boxes on article:", callouts);

  const tipLabel = await page.getByText("Quick tip", { exact: true }).count();
  const mistakeLabel = await page.getByText("Common mistake", { exact: true }).count();
  console.log("Quick tip present:", tipLabel > 0, "| Common mistake present:", mistakeLabel > 0);

  const banner = page.getByRole("region", { name: "Sale notice" });
  console.log("Sale banner visible:", await banner.isVisible());
  console.log("Banner text:", (await banner.textContent())?.replace(/\s+/g, " ").trim().slice(0, 90));

  const mailto = await page.locator('a[href^="mailto:kakurosolver@gmail.com"]').count();
  console.log("Mailto link present:", mailto > 0);

  await page.getByRole("button", { name: "Dismiss sale notice" }).click();
  await page.waitForTimeout(300);
  console.log("Banner hidden after dismiss:", !(await banner.isVisible()));

  const stored = await page.evaluate(() => localStorage.getItem("kks:forsale-dismissed"));
  console.log("Dismissal persisted:", stored === "1");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  console.log("Banner stays hidden after reload:", !(await banner.isVisible()));

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const solve = page.getByRole("button", { name: /^Solve$/i }).first();
  await solve.click();
  await page.waitForTimeout(2000);
  const stepOf = await page.getByText(/Step \d+ of \d+/i).first().textContent().catch(() => null);
  console.log("Solver step indicator:", stepOf ?? "(none)");

  await page.screenshot({ path: "test-results/home-final.png" });

  await page.goto(`${BASE}/learn/kakuro-combinations`, { waitUntil: "networkidle" });
  await page.screenshot({ path: "test-results/article-final.png" });

  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await mobile.goto(`${BASE}/learn/how-to-solve-kakuro`, { waitUntil: "networkidle" });
  const mobileBanner = await mobile.getByRole("region", { name: "Sale notice" }).isVisible();
  console.log("Banner visible on mobile:", mobileBanner);
  const overflow = await mobile.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  console.log("Horizontal overflow on mobile:", overflow);
  await mobile.screenshot({ path: "test-results/mobile-final.png" });

  console.log("\nJS errors:", errors.length);
  for (const error of errors.slice(0, 5)) console.log("  -", error.slice(0, 140));

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
