import { chromium } from "playwright";

const BASE = "http://localhost:3112";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3000);

  const trigger = page.getByRole("button", { name: "Give feedback" });
  console.log("1. footer trigger present:", (await trigger.count()) > 0);

  await trigger.first().click();
  await page.waitForTimeout(500);
  console.log("2. dialog opened:", (await page.getByRole("dialog").count()) > 0);

  // Submit must be disabled until the minimum length is met.
  const submit = page.getByRole("button", { name: /^Send feedback$/ });
  console.log("3. submit disabled while empty:", await submit.isDisabled());

  await page.fill("#feedback-message", "The step list scrolls past the grid on a small laptop.");
  await page.waitForTimeout(300);
  console.log("4. submit enabled after typing:", !(await submit.isDisabled()));

  await page.screenshot({ path: "test-results/feedback-dialog.png" });

  await submit.click();
  await page.waitForTimeout(5000);

  const thanks = await page.getByText(/Thanks, that is useful/i).count();
  console.log("5. confirmation shown:", thanks > 0);
  await page.screenshot({ path: "test-results/feedback-sent.png" });

  console.log("\npage errors:", errors.length);
  for (const e of errors.slice(0, 3)) console.log("  -", e.slice(0, 140));

  await browser.close();
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
