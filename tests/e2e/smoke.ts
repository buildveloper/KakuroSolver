import { chromium, type Page } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));

  await page.goto(BASE, { waitUntil: "networkidle" });

  const h1 = await page.locator("h1").first().textContent();
  console.log("H1:", h1?.trim().slice(0, 70));

  const grid = page.locator('[role="grid"]').first();
  await grid.waitFor({ timeout: 15000 });
  const cellCount = await grid.locator('[role="gridcell"]').count();
  console.log("Grid cells rendered:", cellCount);

  const solveButton = page.getByRole("button", { name: /^Solve$/i }).first();
  const hasSolve = await solveButton.count();
  console.log("Solve button present:", hasSolve > 0);

  if (hasSolve > 0) {
    console.log("Solve button disabled:", await solveButton.isDisabled());
    await solveButton.click();
    await page.waitForTimeout(2500);

    const stepText = await page.getByText(/Step \d+ of \d+/i).first().textContent().catch(() => null);
    console.log("Step indicator:", stepText ?? "(not found)");

    const stepItems = await page.locator("ol li button").count();
    console.log("Step list entries:", stepItems);

    const next = page.getByRole("button", { name: /next step/i }).first();
    if (await next.count()) {
      await next.click();
      await page.waitForTimeout(400);
      const after = await page.getByText(/Step \d+ of \d+/i).first().textContent().catch(() => null);
      console.log("After next:", after ?? "(none)");
    }
  }

  await page.screenshot({ path: "test-results/solver.png", fullPage: false });

  await page.goto(`${BASE}/kakuro-combinations`, { waitUntil: "networkidle" });
  const combinationRows = await page.locator("table tbody tr").count();
  console.log("Combination table rows:", combinationRows);
  await page.screenshot({ path: "test-results/combinations.png" });

  await page.goto(`${BASE}/ar/learn/kakuro-techniques`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const dir = await page.locator("html").getAttribute("dir");
  console.log("Arabic page dir:", dir);

  await page.goto(`${BASE}/learn/choosing-kakuro-puzzles`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const affiliate = await page.locator('a[rel*="sponsored"]').count();
  console.log("Affiliate links on article:", affiliate);

  console.log("\nConsole errors:", errors.length);
  for (const error of errors.slice(0, 8)) console.log("  -", error.slice(0, 160));

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
