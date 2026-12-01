import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const EMAIL = `live-${Date.now()}@example.com`;
const PASSWORD = "live-password-123";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  const paddleRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 200));
  });
  page.on("pageerror", (error) => errors.push(`PAGEERROR ${error.message}`));
  page.on("request", (request) => {
    if (request.url().includes("paddle")) paddleRequests.push(request.url());
  });

  // 1. Pricing page loads and initialises Paddle with the live token.
  await page.goto(`${BASE}/pricing`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3500);

  const heading = await page.locator("h1").first().textContent();
  const premiumVisible = await page.getByText("Premium", { exact: false }).count();
  const paddleLoaded = await page.evaluate(() => Boolean((window as any).Paddle));
  const paddleEnv = await page.evaluate(() => {
    const p = (window as any).Paddle;
    return p?.Environment?.current ?? "unknown";
  });
  const ctaText = await page.getByRole("button", { name: /Go Premium/i }).textContent().catch(() => null);

  console.log("pricing h1:", heading?.trim());
  console.log("Paddle.js loaded:", paddleLoaded, "| environment:", paddleEnv);
  console.log("CTA:", ctaText?.trim() ?? "(none)");
  console.log("paddle requests:", paddleRequests.length);

  // 2. Clicking upgrade while signed out should route to signup.
  await page.getByRole("button", { name: /Go Premium/i }).click();
  await page.waitForTimeout(2500);
  console.log("click while signed out -> url:", page.url().replace(BASE, ""));

  // 3. Signed-in path: create an account, come back, check checkout opens.
  if (!page.url().includes("/signup")) {
    await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  }
  await page.fill("#email", EMAIL);
  await page.fill("#password", PASSWORD);
  await page.fill("#confirm", PASSWORD);
  await page.getByRole("button", { name: /Create account/i }).click();
  await page.waitForTimeout(6000);
  const created = await page.getByText("Save your recovery code", { exact: true }).count();
  console.log("account created:", created > 0);
  if (created > 0) {
    await page.getByRole("button", { name: /I have saved this code/i }).click();
    await page.waitForTimeout(1500);
  }

  await page.goto(`${BASE}/pricing`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const manage = await page.getByRole("button", { name: /Manage subscription/i }).count();
  const upgrade = await page.getByRole("button", { name: /Go Premium/i }).count();
  console.log("after signup -> manage:", manage > 0, "| upgrade:", upgrade > 0);

  await page.screenshot({ path: "test-results/pricing-live.png" });

  console.log("\nconsole errors:", errors.length);
  for (const error of errors.slice(0, 5)) console.log("  -", error);

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
