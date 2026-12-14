/**
 * Lab interaction latency (INP candidate) at a 375px viewport with 4x CPU
 * throttling. Chrome's Event Timing API gives the duration of each real
 * interaction; the reported value is the 98th percentile and the worst event.
 *
 * This is not CrUX field INP. It is the only honest way to measure INP locally:
 * Lighthouse reports LCP/CLS/TBT but not INP.
 *
 *   BASE_URL=http://localhost:3111 node --experimental-strip-types tests/e2e/measure-inp.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3111").replace(/\/$/, "");
const OUT = "seo/imports/coverage-2026-12-14/inp-mobile.json";

type Row = { route: string; events: number; p98: number | null; max: number | null; durations: number[] };

const observer = `
  window.__inp = [];
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.interactionId) window.__inp.push(Math.round(entry.duration));
      }
    }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  } catch {}
  Object.defineProperty(window, "print", { configurable: true, value: () => {} });
`;

async function measure(page: import("playwright").Page, route: string, interact: (page: import("playwright").Page) => Promise<void>) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 45_000 });
  await page.waitForTimeout(800);
  await interact(page);
  await page.waitForTimeout(800);
  const durations = await page.evaluate(() => (window as unknown as { __inp: number[] }).__inp);
  durations.sort((a, b) => a - b);
  const p98 = durations.length > 0 ? durations[Math.max(0, Math.ceil(durations.length * 0.98) - 1)] : null;
  const max = durations.length > 0 ? durations[durations.length - 1] : null;
  const row: Row = { route, events: durations.length, p98, max, durations };
  console.log(JSON.stringify(row));
  return row;
}

async function main() {
  mkdirSync("seo/imports/coverage-2026-12-14", { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(observer);

  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  const rows: Row[] = [];

  rows.push(
    await measure(page, "/", async (p) => {
      const solve = p.getByRole("button", { name: /^(solve|oplossen|resolver|résoudre|lösen)$/i });
      if (await solve.count()) await solve.first().click();
      await p.waitForTimeout(1200);
      const cell = p.locator('button[role="gridcell"]').first();
      if (await cell.count()) await cell.click();
    }),
  );

  rows.push(
    await measure(page, "/kakuro-combinations/4", async (p) => {
      const print = p.getByRole("button", { name: /print/i });
      if (await print.count()) await print.click();
      const downloadPromise = p.waitForEvent("download");
      await p.getByRole("button", { name: /csv/i }).first().click();
      await downloadPromise;
    }),
  );

  rows.push(
    await measure(page, "/learn/four-cell-combinations", async (p) => {
      const print = p.getByRole("button", { name: /print/i });
      if (await print.count()) await print.click();
      const downloadPromise = p.waitForEvent("download");
      await p.getByRole("button", { name: /csv/i }).first().click();
      await downloadPromise;
    }),
  );

  rows.push(
    await measure(page, "/ja", async (p) => {
      const menu = p.locator('button[aria-controls="mobile-nav"]');
      if (await menu.count()) {
        await menu.click();
        await p.waitForTimeout(200);
        await menu.click();
      }
    }),
  );

  writeFileSync(OUT, JSON.stringify({ base: BASE, viewport: "375x812", cpuThrottle: 4, rows }, null, 2));
  console.log(`wrote ${OUT}`);
  await browser.close();
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
