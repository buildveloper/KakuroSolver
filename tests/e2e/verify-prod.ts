import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const EMAIL = `verify-${Date.now()}@example.com`;
const PASSWORD = "verify-password-123";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 200));
  });

  // 1. Daily puzzle must come from Convex.
  await page.goto(`${BASE}/daily-kakuro`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const dailyHeading = await page.locator("h1").first().textContent();
  const gridPresent = (await page.locator('[role="grid"]').count()) > 0;
  const leaderboardHeading = await page.getByText("Today's fastest", { exact: true }).count();
  console.log("daily h1:", dailyHeading?.trim(), "| grid:", gridPresent, "| leaderboard:", leaderboardHeading > 0);

  // 2. Sign up a real account.
  await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await page.fill("#email", EMAIL);
  await page.fill("#password", PASSWORD);
  await page.fill("#confirm", PASSWORD);
  await page.getByRole("button", { name: /Create account/i }).click();
  await page.waitForTimeout(4000);

  const recoveryTitle = await page
    .getByText("Save your recovery code", { exact: true })
    .count();
  console.log("signup succeeded (recovery screen):", recoveryTitle > 0);
  if (recoveryTitle > 0) {
    const code = await page.locator("pre").textContent();
    console.log("recovery code format:", code?.trim());
    await page.getByRole("button", { name: /I have saved this code/i }).click();
    await page.waitForTimeout(1500);
  }

  // 3. Stats page should now render for the signed-in user.
  await page.goto(`${BASE}/stats`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const statsTitle = await page.getByText("Your stats", { exact: true }).count();
  const emptyState = await page.getByText("Sign in to see your stats", { exact: true }).count();
  console.log("stats page signed in:", statsTitle > 0, "| still showing sign-in:", emptyState > 0);

  // 4. Solve the default grid and confirm it records.
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Solve$/i }).first().click();
  await page.waitForTimeout(3000);
  const stepText = await page.getByText(/Step \d+ of \d+/i).first().textContent().catch(() => null);
  console.log("solver steps:", stepText ?? "(none)");

  await page.goto(`${BASE}/stats`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const solvedCount = await page.locator("p").filter({ hasText: /^Puzzles solved$/ }).count();
  console.log("stats rendered after solve:", solvedCount > 0);

  // 5. Check for any Convex connectivity errors.
  const convexErrors = errors.filter((e) => /convex|websocket|500|401/i.test(e));
  console.log("convex-related errors:", convexErrors.length);
  for (const error of convexErrors.slice(0, 5)) console.log("  -", error);

  await page.screenshot({ path: "test-results/prod-verify.png" });
  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
