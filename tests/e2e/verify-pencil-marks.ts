import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3111";
const VIEWPORTS = [
  // 320 is the narrowest phone still in use (iPhone SE 1st gen); 62% of the
  // site's impressions come from phones, so the layout must hold there.
  { name: "phone-small", width: 320, height: 568, touch: true },
  { name: "mobile", width: 375, height: 667, touch: true },
  { name: "phone-large", width: 390, height: 844, touch: true },
  { name: "tablet", width: 768, height: 1024, touch: true },
  { name: "desktop", width: 1280, height: 900, touch: false },
];

const panelOf = (page: import("playwright").Page) => page.getByTestId("clue-panel");

async function runViewport(
  browser: import("playwright").Browser,
  viewport: { name: string; width: number; height: number; touch: boolean },
) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.touch,
    isMobile: viewport.touch,
  });
  const label = `${viewport.name} ${viewport.width}x${viewport.height}`;

  try {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.locator('[role="grid"]').first().waitFor();

    const clue = page.getByRole("button", { name: /^Across clue \d/ }).first();
    await clue.click();
    const panel = panelOf(page);
    await panel.waitFor();

    assert.equal(
      await panel.getByTestId("mark-mode-grid").getAttribute("aria-pressed"),
      "true",
      `${label}: grid marks should be the default`,
    );

    const marked = page.locator("[data-marks]");
    const markedCount = await marked.count();
    assert.ok(markedCount > 0, `${label}: no pencil marks rendered`);
    assert.equal(
      await marked.count(),
      await page.locator('[role="gridcell"][aria-label*="candidates"]').count(),
      `${label}: a marked cell is not labelled for screen readers`,
    );

    const outsideRun = await page.evaluate(() => {
      return [...document.querySelectorAll("[data-marks]")].filter((node) => {
        const button = node.closest('[role="gridcell"]');
        const className = button?.getAttribute("class") ?? "";
        return !className.includes("bg-accent-soft");
      }).length;
    });
    assert.equal(outsideRun, 0, `${label}: marks appear outside the selected run`);

    const firstMarkedCell = page.locator('[role="gridcell"]:has([data-marks])').first();
    await firstMarkedCell.click();
    await page.waitForTimeout(100);

    const paletteDigits = panel.locator('[data-testid^="mark-cell-"]');
    const paletteCount = await paletteDigits.count();
    assert.ok(paletteCount > 0, `${label}: palette is empty`);
    const box = await paletteDigits.first().boundingBox();
    assert.ok(box && box.width >= 40 && box.height >= 40, `${label}: mark tap target is too small`);

    const digit = (await paletteDigits.first().textContent())?.trim() ?? "";
    await paletteDigits.first().click();
    await page.waitForTimeout(100);

    assert.equal(
      await paletteDigits.first().getAttribute("aria-pressed"),
      "true",
      `${label}: one click did not remove the mark`,
    );
    assert.match(
      (await page.getByTestId("marks-live").textContent()) ?? "",
      new RegExp(`${digit} removed`),
      `${label}: removal was not announced`,
    );
    assert.ok(
      await page.evaluate((value) => {
        return [...document.querySelectorAll("[data-marks]")].every((node) => {
          const marks = (node.getAttribute("data-marks") ?? "").split(",");
          if (!marks.includes(String(value))) return true;
          return (node.getAttribute("data-struck") ?? "").split(",").includes(String(value));
        });
      }, digit),
      `${label}: the ruled-out digit is not struck in every cell of the run`,
    );

    await paletteDigits.first().click();
    await page.waitForTimeout(100);
    assert.equal(
      await paletteDigits.first().getAttribute("aria-pressed"),
      "false",
      `${label}: a second click did not restore the mark`,
    );
    assert.match(
      (await page.getByTestId("marks-live").textContent()) ?? "",
      new RegExp(`${digit} restored`),
      `${label}: restore was not announced`,
    );

    // Rule a digit out in grid mode, then confirm the side list sees the same state.
    const sideDigit = panel.locator('[data-testid^="mark-cell-"]').first();
    const sharedDigit = (await sideDigit.textContent())?.trim() ?? "";
    await sideDigit.click();
    await page.waitForTimeout(100);
    await panel.getByTestId("mark-mode-list").click();
    await page.waitForTimeout(100);
    assert.equal(await page.locator("[data-marks]").count(), 0, `${label}: marks show in side-list mode`);
    assert.equal(
      await panel.locator(`[data-testid="clue-digit-${sharedDigit}"]`).getAttribute("aria-pressed"),
      "true",
      `${label}: side list did not inherit the grid elimination`,
    );

    // A side-list elimination must come back to the grid.
    const listToggle = panel.locator('[data-testid^="clue-digit-"]:not([disabled])').last();
    const listDigit = (await listToggle.textContent())?.trim() ?? "";
    await listToggle.click();
    await page.waitForTimeout(100);
    await panel.getByTestId("mark-mode-grid").click();
    await page.waitForTimeout(100);
    assert.ok(
      await page.evaluate((value) => {
        return [...document.querySelectorAll("[data-marks]")].some((node) => {
          const marks = (node.getAttribute("data-marks") ?? "").split(",");
          const struck = (node.getAttribute("data-struck") ?? "").split(",");
          return marks.includes(String(value)) && struck.includes(String(value));
        });
      }, listDigit),
      `${label}: grid did not inherit the side-list elimination`,
    );

    const struckCount = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("[data-struck]")].reduce((total, node) => {
          const struck = (node.getAttribute("data-struck") ?? "").split(",").filter(Boolean);
          return total + struck.length;
        }, 0),
      );
    const clickActiveMark = async () => {
      const button = panel.locator('[data-testid^="mark-cell-"][aria-pressed="false"]').first();
      assert.ok(await button.count(), `${label}: no removable mark left in the palette`);
      await button.click();
      await page.waitForTimeout(100);
    };

    // Undo button.
    const beforeUndo = await struckCount();
    await clickActiveMark();
    assert.ok((await struckCount()) > beforeUndo, `${label}: removal did not add a struck mark`);
    const undo = panel.getByTestId("mark-undo");
    assert.equal(await undo.isDisabled(), false, `${label}: undo stayed disabled`);
    await undo.click();
    await page.waitForTimeout(100);
    assert.equal(await struckCount(), beforeUndo, `${label}: undo button did not revert the removal`);

    // Keyboard undo.
    await clickActiveMark();
    assert.ok((await struckCount()) > beforeUndo, `${label}: keyboard removal did not apply`);
    await page.keyboard.press("ControlOrMeta+z");
    await page.waitForTimeout(100);
    assert.equal(await struckCount(), beforeUndo, `${label}: Ctrl/Cmd+Z did not revert the removal`);

    // Reset the selected clue, then undo the reset.
    await clickActiveMark();
    await clickActiveMark();
    assert.ok((await struckCount()) > beforeUndo, `${label}: reset setup did not add marks`);
    const resetRun = panel.getByRole("button", { name: "Reset this clue" });
    assert.equal(await resetRun.isDisabled(), false, `${label}: reset stayed disabled`);
    await resetRun.click();
    await page.waitForTimeout(100);
    assert.equal(await struckCount(), 0, `${label}: reset did not clear the run`);
    await undo.click();
    await page.waitForTimeout(100);
    assert.ok((await struckCount()) > 0, `${label}: undo did not restore a reset`);

    // Reset the whole grid, then undo that too.
    await clickActiveMark();
    const resetAll = panel.getByRole("button", { name: "Reset all eliminations" });
    assert.equal(await resetAll.isDisabled(), false, `${label}: reset-all stayed disabled`);
    await resetAll.click();
    await page.waitForTimeout(100);
    assert.equal(await struckCount(), 0, `${label}: reset all did not clear every run`);
    await undo.click();
    await page.waitForTimeout(100);
    assert.ok((await struckCount()) > 0, `${label}: undo did not restore reset-all`);

    // Keyboard: palette reachable with Tab, arrows move between marks, Enter
    // toggles the focused one, and focus stays visible.
    await panel.getByTestId("mark-mode-grid").focus();
    let reached = false;
    for (let press = 0; press < 10; press++) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(
        () => document.activeElement?.getAttribute("data-testid") ?? "",
      );
      if (focused.startsWith("mark-cell-")) {
        reached = true;
        break;
      }
    }
    assert.ok(reached, `${label}: palette is not reachable with Tab`);

    const focusedBefore = await page.evaluate(
      () => document.activeElement?.getAttribute("data-testid") ?? "",
    );
    await page.keyboard.press("ArrowRight");
    const focusedAfter = await page.evaluate(
      () => document.activeElement?.getAttribute("data-testid") ?? "",
    );
    assert.notEqual(focusedAfter, focusedBefore, `${label}: arrow keys do not move between marks`);

    const pressedBefore = await page.evaluate(
      () => document.activeElement?.getAttribute("aria-pressed") ?? "",
    );
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    const pressedAfter = await page.evaluate(
      () => document.activeElement?.getAttribute("aria-pressed") ?? "",
    );
    assert.notEqual(pressedAfter, pressedBefore, `${label}: Enter did not toggle the mark`);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);

    // The mode choice is remembered for the session, not reset per panel.
    await panel.getByTestId("mark-mode-list").click();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    await clue.click();
    await panel.waitFor();
    assert.equal(
      await panel.getByTestId("mark-mode-list").getAttribute("aria-pressed"),
      "true",
      `${label}: the mode choice was not remembered`,
    );
    assert.equal(await page.locator("[data-marks]").count(), 0, `${label}: marks reappeared in list mode`);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    assert.equal(overflow, false, `${label}: document overflows horizontally`);
    console.log(
      `PASS ${label}: marks, palette, one-click toggle, shared state, undo, reset and session mode`,
    );
  } finally {
    await page.close();
  }
}

async function runRtl(browser: import("playwright").Browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
  try {
    await page.goto(`${BASE}/ar`, { waitUntil: "networkidle" });
    await page.locator('[role="grid"]').first().waitFor();

    assert.equal(
      await page.evaluate(() => document.documentElement.dir),
      "rtl",
      "rtl: Arabic page did not switch direction",
    );

    // Black clue cells are divs. Labels are localised, so probe their
    // across/down buttons until a run with marks opens.
    const blackCells = page.locator('div[role="gridcell"]');
    const totalCells = await blackCells.count();
    let marked = 0;
    for (let index = 0; index < Math.min(totalCells, 12) && marked === 0; index++) {
      const buttons = blackCells.nth(index).locator("button");
      const buttonCount = await buttons.count();
      for (let button = 0; button < buttonCount && marked === 0; button++) {
        await buttons.nth(button).click();
        await page.waitForTimeout(80);
        marked = await page.locator("[data-marks]").count();
      }
    }
    assert.ok(marked > 0, "rtl: no clue opened with pencil marks");

    const panel = panelOf(page);
    await panel.waitFor();
    assert.equal(
      await page.locator("[data-marks]").first().getAttribute("dir"),
      "ltr",
      "rtl: the mark keypad order should stay left-to-right",
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    assert.equal(overflow, false, "rtl: document overflows horizontally");
    console.log("PASS rtl ar 375x667: marks render and keep keypad order");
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
    await runRtl(browser);
  } finally {
    await browser.close();
  }
  console.log("\nAll pencil-mark viewport checks passed.");
}

main().catch((error) => {
  console.error(`FAIL: ${(error as Error).message}`);
  process.exit(1);
});
