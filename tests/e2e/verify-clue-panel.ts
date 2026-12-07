import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const VIEWPORTS = [
  { name: "mobile", width: 375, height: 667 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 900 },
];

const cluePanel = (page: import("playwright").Page) => page.getByTestId("clue-panel");

async function runViewport(
  browser: import("playwright").Browser,
  viewport: { name: string; width: number; height: number },
) {
  const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
  const label = `${viewport.name} ${viewport.width}x${viewport.height}`;

  try {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.locator('[role="grid"]').first().waitFor();

    const clue = page.getByRole("button", { name: /^Across clue \d/ }).first();
    assert.equal(await clue.count(), 1, `${label}: no across clue found`);
    await clue.click();

    const panel = cluePanel(page);
    await panel.waitFor();
    // Grid marks are the default surface now; the combination chips live in the
    // side-list mode this script exercises.
    await panel.getByTestId("mark-mode-list").click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    if (overflow) {
      const offenders = await page.evaluate(() => {
        const vw = window.innerWidth;
        return [...document.querySelectorAll("*")]
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return {
              tag: el.tagName,
              cls: String(el.className).slice(0, 100),
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              text: (el.textContent ?? "").trim().slice(0, 40),
            };
          })
          .filter((item) => item.right > vw + 1 || item.left < -1)
          .slice(0, 20);
      });
      console.log(JSON.stringify({ label, offenders }, null, 2));
    }
    assert.equal(overflow, false, `${label}: document overflows horizontally`);

    const digit = panel.locator('[data-testid^="clue-digit-"]').first();
    const box = await digit.boundingBox();
    assert.ok(box && box.width >= 40 && box.height >= 40, `${label}: digit tap target is too small`);
    console.log(`PASS ${label}: panel opens, no overflow, tap target ${box?.width}x${box?.height}`);

    const chipsBefore = await panel.locator("li").allTextContents();
    assert.ok(chipsBefore.length > 0, `${label}: no combination chips`);
    const firstDigit = Number(chipsBefore[0].trim().match(/\d/)?.[0] ?? "1");

    const clueCell = clue.locator("xpath=ancestor::*[@role='gridcell'][1]");
    const firstRunCell = clueCell.locator("xpath=following-sibling::*[1]");
    await firstRunCell.click();
    await panel.waitFor();
    await page.keyboard.press(String(firstDigit));
    await page.waitForTimeout(150);

    const chipsAfter = await panel.locator("li").allTextContents();
    assert.ok(chipsAfter.length > 0, `${label}: filtering removed every chip`);
    assert.ok(
      chipsAfter.every((text) => text.includes(String(firstDigit))),
      `${label}: known digit ${firstDigit} was not applied to every chip`,
    );
    console.log(`PASS ${label}: known digit ${firstDigit} filters the combinations`);

    const toggle = panel.locator('[data-testid^="clue-digit-"]:not([disabled])').first();
    const toggleId = await toggle.getAttribute("data-testid");
    assert.ok(toggleId, `${label}: no enabled digit toggle`);
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    await toggle.click();
    await page.waitForTimeout(100);
    assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    const resetRun = panel.getByRole("button", { name: "Reset this clue" });
    assert.equal(await resetRun.isDisabled(), false, `${label}: reset did not enable`);

    const showAll = panel.getByRole("button", { name: "Show all combinations" });
    if ((await showAll.count()) > 0) {
      await showAll.click();
      await page.waitForTimeout(100);
      assert.equal(
        await panel.getByRole("button", { name: "Hide eliminated combinations" }).count(),
        1,
        `${label}: show-all did not toggle`,
      );
    }

    await resetRun.click();
    await page.waitForTimeout(100);
    assert.equal(await resetRun.isDisabled(), true, `${label}: reset did not clear`);
    assert.equal(
      await panel.locator('[data-testid^="clue-digit-"][aria-pressed="true"]').count(),
      0,
      `${label}: a digit is still ruled out after reset`,
    );
    console.log(`PASS ${label}: elimination, show-all and reset work`);

    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    console.log(`PASS ${label}: Escape clears the selection`);

    await clue.focus();
    await page.keyboard.press("Enter");
    await panel.waitFor();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    console.log(`PASS ${label}: keyboard selection and Escape work`);

    await clue.click();
    await panel.waitFor();
    const whiteCells = page.locator('button[role="gridcell"]');
    const count = await whiteCells.count();
    let clickedOutside = false;
    for (let i = 0; i < count; i++) {
      const cell = whiteCells.nth(i);
      const className = (await cell.getAttribute("class")) ?? "";
      const aria = (await cell.getAttribute("aria-label")) ?? "";
      const highlighted =
        className.includes("bg-accent-soft/50") || className.includes("bg-accent-soft ring");
      if (aria.startsWith("Empty cell") && !highlighted) {
        await cell.click();
        clickedOutside = true;
        break;
      }
    }
    assert.equal(clickedOutside, true, `${label}: no white cell outside the run`);
    await panel.waitFor({ state: "hidden" });
    console.log(`PASS ${label}: clicking outside the run clears the selection`);

    await clue.click();
    await panel.waitFor();
    await panel.locator('[data-testid^="clue-digit-"]:not([disabled])').first().click();
    await page.getByRole("combobox", { name: "Grid size" }).selectOption("5");
    await panel.waitFor({ state: "hidden" });
    console.log(`PASS ${label}: changing the puzzle clears the clue selection`);
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    for (const viewport of VIEWPORTS) {
      await runViewport(browser, viewport);
    }
  } finally {
    await browser.close();
  }
  console.log("\nAll clue-panel viewport checks passed.");
}

main().catch((error) => {
  console.error(`FAIL: ${(error as Error).message}`);
  process.exit(1);
});
