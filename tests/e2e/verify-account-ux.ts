import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const EMAIL = `menu-${Date.now()}@example.com`;
const PASSWORD = "menu-password-123";

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);

  const banner = await page.getByRole("region", { name: "Sale notice" }).count();
  console.log("1. for-sale banner present (should be 0):", banner);

  const signUpBefore = await page.getByRole("link", { name: /Create account/i }).count();
  const signInBefore = await page.getByRole("link", { name: /^Sign in$/i }).count();
  console.log("2. signed out header -> Create account:", signUpBefore > 0, "| Sign in:", signInBefore > 0);

  // Sign up.
  await page.goto(`${BASE}/signup`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.fill("#email", EMAIL);
  await page.fill("#password", PASSWORD);
  await page.fill("#confirm", PASSWORD);
  await page.getByRole("button", { name: /Create account/i }).click();
  await page.waitForTimeout(6000);

  const confirmation = await page.getByText(/Account created/i).count();
  const recoveryTitle = await page.getByText("Save your recovery code", { exact: true }).count();
  console.log("3. signup confirmation shown:", confirmation > 0, "| recovery screen:", recoveryTitle > 0);

  if (recoveryTitle > 0) {
    await page.getByRole("button", { name: /I have saved this code/i }).click();
    await page.waitForTimeout(2000);
  }

  // Header must now show the account, not "Create account".
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);

  const signUpAfter = await page.getByRole("link", { name: /Create account/i }).count();
  const signInAfter = await page.getByRole("link", { name: /^Sign in$/i }).count();
  const menuButton = await page.locator('button[aria-haspopup="menu"]').count();
  const menuLabel = menuButton > 0
    ? await page.locator('button[aria-haspopup="menu"]').first().textContent()
    : null;

  console.log("4. signed in header -> Create account:", signUpAfter > 0, "| Sign in:", signInAfter > 0);
  console.log("5. account menu present:", menuButton > 0, "| label:", menuLabel?.trim());

  if (menuButton > 0) {
    await page.locator('button[aria-haspopup="menu"]').first().click();
    await page.waitForTimeout(600);
    const menuItems = await page.locator('[role="menu"] a, [role="menu"] button').count();
    const hasSignOut = await page.getByRole("menuitem", { name: /Sign out/i }).count();
    console.log("6. menu items:", menuItems, "| Sign out item:", hasSignOut > 0);
    await page.screenshot({ path: "test-results/header-signedin.png" });
  }

  // Contact page.
  await page.goto(`${BASE}/contact`, { waitUntil: "networkidle" });
  const mailto = await page.locator('a[href^="mailto:kakurosolver@gmail.com"]').count();
  console.log("7. contact page mailto:", mailto > 0);

  console.log("\npage errors:", errors.length);
  for (const error of errors.slice(0, 4)) console.log("  -", error.slice(0, 140));

  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
