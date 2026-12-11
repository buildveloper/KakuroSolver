/**
 * Browser checks for the support prompt.
 *
 *   node --experimental-strip-types tests/e2e/verify-support.ts
 *   BASE_URL=http://localhost:3111 ...
 *
 * The normal contexts override navigator.webdriver and use a non-headless UA so
 * the production bot guard does not hide the card during the test. The
 * Googlebot context deliberately keeps both signals on.
 */
import assert from "node:assert/strict";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3111";
const SUPPORT_URL = "https://buymeamalt.com/@protosan";
const NORMAL_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const GOOGLEBOT_UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const viewports = [
  { name: "375", width: 375, height: 812, mobile: true },
  { name: "768", width: 768, height: 1024, mobile: false },
  { name: "1280", width: 1280, height: 800, mobile: false },
];

type Box = { x: number; y: number; width: number; height: number };

function overlaps(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

async function normalContext(browser: Browser, width: number, height: number) {
  const context = await browser.newContext({
    viewport: { width, height },
    userAgent: NORMAL_UA,
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          (window as unknown as { __copied?: string }).__copied = text;
        },
      },
    });
  });
  return context;
}

async function solve(page: Page) {
  await page.getByRole("button", { name: /^Solve$/ }).first().click();
  await page
    .getByText(/Free and built by one person/i)
    .first()
    .waitFor({ state: "visible", timeout: 20000 });
}

async function cardBox(page: Page): Promise<Box | null> {
  const card = page.getByRole("region", { name: "Support the tool" });
  return (await card.count()) ? await card.boundingBox() : null;
}

async function checkNoCard(page: Page) {
  assert.equal(
    await page.getByRole("region", { name: "Support the tool" }).count(),
    0,
    "support card should not be rendered",
  );
}

async function runViewport(browser: Browser, viewport: (typeof viewports)[number]) {
  const context = await normalContext(browser, viewport.width, viewport.height);
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });

  await checkNoCard(page);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    0,
    `${viewport.name}: horizontal overflow before interaction`,
  );

  await solve(page);

  const card = await cardBox(page);
  assert.ok(card, `${viewport.name}: card should appear after solving`);
  if (viewport.name === "375") {
    assert.ok(card!.height <= 64, `${viewport.name}: card height ${card!.height} > 64`);
  }
  assert.ok(card!.width <= 322, `${viewport.name}: card width ${card!.width} > 320`);

  const grid = await page.locator('[role="grid"]').boundingBox();
  assert.ok(grid, `${viewport.name}: grid missing`);
  assert.equal(overlaps(card!, grid!), false, `${viewport.name}: card overlaps grid`);

  const tab = page.locator(`a[href="${SUPPORT_URL}"][aria-label="Support the tool"]`);
  if (viewport.name === "1280") {
    assert.equal(await tab.isVisible(), true, "side tab should be visible at 1280");
    const tabBox = await tab.boundingBox();
    assert.ok(tabBox, "side tab box missing");
    assert.ok(tabBox!.x >= 1216, `side tab x=${tabBox!.x} overlaps 72rem content`);
    assert.equal(overlaps(tabBox!, grid!), false, "side tab overlaps grid");
  } else {
    assert.equal(await tab.isVisible(), false, `${viewport.name}: side tab should be hidden`);
  }

  const footerLink = page.locator("footer").getByRole("link", { name: "Support this tool" });
  assert.equal(await footerLink.isVisible(), true, `${viewport.name}: footer support link`);
  assert.equal(await footerLink.getAttribute("href"), SUPPORT_URL);
  assert.equal(await footerLink.getAttribute("target"), "_blank");
  assert.equal(await footerLink.getAttribute("rel"), "noopener noreferrer");

  // Both dismissal paths must stick for the rest of the session. Escape is
  // exercised at 375/768, the close button at 1280.
  if (viewport.name === "1280") {
    await page.getByRole("button", { name: "Dismiss support message" }).click();
  } else {
    await page.keyboard.press("Escape");
  }
  await page
    .getByRole("region", { name: "Support the tool" })
    .waitFor({ state: "hidden", timeout: 3000 });

  await page.reload({ waitUntil: "networkidle" });
  await checkNoCard(page);
  await solve(page);
  await checkNoCard(page);

  await context.close();
}

async function runClueCopy(browser: Browser, width: number, height: number, label: string) {
  const context = await normalContext(browser, width, height);
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "Across clue 31" }).first().click();
  const panel = page.locator('[data-testid="clue-panel"]');
  await panel.waitFor({ state: "visible", timeout: 10000 });

  await page.getByRole("button", { name: "Copy solution" }).click();
  await page
    .getByRole("region", { name: "Support the tool" })
    .waitFor({ state: "visible", timeout: 5000 });

  const card = await cardBox(page);
  const panelBox = await panel.boundingBox();
  const gridBox = await page.locator('[role="grid"]').boundingBox();
  assert.ok(card && panelBox && gridBox, `${label}: missing boxes`);
  assert.equal(overlaps(card!, panelBox!), false, `${label}: card overlaps clue panel`);
  assert.equal(overlaps(card!, gridBox!), false, `${label}: card overlaps grid`);
  assert.ok(
    await page.getByText(/Free and built by one person/i).count(),
    `${label}: inline support line missing after copy`,
  );

  await context.close();
}

async function runGooglebot(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent: GOOGLEBOT_UA,
  });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await solve(page);
  await checkNoCard(page);
  await context.close();
}

async function main() {
  const browser = await chromium.launch();
  try {
    for (const viewport of viewports) {
      await runViewport(browser, viewport);
      console.log(`ok support ${viewport.name}`);
    }
    await runClueCopy(browser, 375, 812, "375");
    console.log("ok support copy/no-overlap 375");
    await runClueCopy(browser, 1280, 800, "1280");
    console.log("ok support copy/no-overlap 1280");
    await runGooglebot(browser);
    console.log("ok support Googlebot");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
