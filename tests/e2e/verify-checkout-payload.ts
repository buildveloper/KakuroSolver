import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const EMAIL = `chk-${Date.now()}@example.com`;
const PASSWORD = "chk-password-123";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.fill("#email", EMAIL);
  await page.fill("#password", PASSWORD);
  await page.fill("#confirm", PASSWORD);
  await page.getByRole("button", { name: /Create account/i }).click();
  await page.waitForTimeout(6000);
  const saved = await page.getByRole("button", { name: /I have saved this code/i }).count();
  if (saved > 0) {
    await page.getByRole("button", { name: /I have saved this code/i }).click();
    await page.waitForTimeout(1500);
  }
  console.log("signed up:", EMAIL);

  // Capture what the checkout call receives.
  await page.addInitScript(() => {
    (window as any).__checkoutCalls = [];
  });

  await page.goto(`${BASE}/pricing`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);

  await page.evaluate(() => {
    const paddle = (window as any).Paddle;
    if (!paddle) return;
    const original = paddle.Checkout.open.bind(paddle.Checkout);
    paddle.Checkout.open = (options: unknown) => {
      (window as any).__checkoutCalls.push(options);
      return undefined;
    };
    void original;
  });

  await page.getByRole("button", { name: /Go Premium/i }).click();
  await page.waitForTimeout(2000);

  const calls = await page.evaluate(() => (window as any).__checkoutCalls);
  console.log("checkout calls:", JSON.stringify(calls, null, 2));

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
