/**
 * Lab Core Web Vitals snapshot.
 *
 * This is not field data and it is not Lighthouse: it runs Chromium through
 * Playwright, records LCP, CLS and a long-task TBT approximation, and prints
 * one JSON line per route/viewport. Run the same script before and after a
 * change and compare the numbers.
 *
 *   node --experimental-strip-types tests/e2e/measure-cwv.ts
 *   BASE_URL=http://localhost:3111 node --experimental-strip-types tests/e2e/measure-cwv.ts
 *
 * INP cannot be measured in a lab without real interactions, so it is reported
 * as null. Field INP must come from Search Console / CrUX.
 */
import { chromium } from "playwright";

declare global {
  interface Window {
    __cwv: { lcp: number; cls: number };
  }
}

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3111";
const LABEL = process.env.LABEL ?? "run";

const ROUTES = ["/", "/nl/how-to-solve-kakuro", "/learn/kakuro-vs-sudoku"];
const VIEWPORTS = [
  { name: "375", width: 375, height: 812, mobile: true },
  { name: "768", width: 768, height: 1024, mobile: true },
  { name: "1280", width: 1280, height: 800, mobile: false },
];

type Metrics = {
  lcp: number;
  cls: number;
  tbt: number;
  longTasks: number;
  afterClickCls: number | null;
};

const observer = `
  window.__cwv = { lcp: 0, cls: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__cwv.lcp = Math.max(window.__cwv.lcp, entry.startTime);
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cwv.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
`;

async function measure(
  route: string,
  viewport: (typeof VIEWPORTS)[number],
): Promise<Metrics> {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.mobile,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.addInitScript(observer);
    await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);

    const before = await page.evaluate(() => {
      const longTasks = performance.getEntriesByType("longtask") as PerformanceEntry[];
      const tbt = longTasks.reduce(
        (total, task) => total + Math.max(0, task.duration - 50),
        0,
      );
      return {
        lcp: Math.round(window.__cwv.lcp),
        cls: Number(window.__cwv.cls.toFixed(4)),
        tbt: Math.round(tbt),
        longTasks: longTasks.length,
      };
    });

    let afterClickCls: number | null = null;
    if (route === "/") {
      const solve = page.getByRole("button", { name: /^(solve|oplossen|resolver|résoudre|lösen)$/i });
      if (await solve.count()) {
        await solve.first().click();
        await page.waitForTimeout(1200);
        afterClickCls = await page.evaluate(() => {
          const longTasks = performance.getEntriesByType("longtask");
          void longTasks;
          return Number(window.__cwv.cls.toFixed(4));
        });
      }
    }

    await context.close();
    return { ...before, afterClickCls };
  } finally {
    await browser.close();
  }
}

async function main() {
  const rows: Record<string, unknown>[] = [];
  for (const route of ROUTES) {
    for (const viewport of VIEWPORTS) {
      const metrics = await measure(route, viewport);
      rows.push({ label: LABEL, route, viewport: viewport.name, ...metrics });
      console.log(JSON.stringify(rows[rows.length - 1]));
    }
  }
  console.log(JSON.stringify({ label: LABEL, summary: rows }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
