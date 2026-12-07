/**
 * Generates the AlternativeTo submission assets from the live site.
 *
 *   node scripts/seo/make-alt-assets.mjs
 *
 * Outputs:
 *   seo/assets/kakuro-solver-icon-512.png
 *   seo/assets/kakuro-solver-home.png
 *   seo/assets/kakuro-solver-clue-panel.png
 *   seo/assets/kakuro-solver-mobile.png
 */
import fs from "node:fs";
import { chromium } from "playwright";

const out = "seo/assets";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });

const svg = fs.readFileSync("src/app/icon.svg", "utf8");
const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
await iconPage.setContent(
  `<style>html,body{margin:0;background:transparent}svg{display:block;width:512px;height:512px}</style>${svg}`,
);
await iconPage.screenshot({
  path: `${out}/kakuro-solver-icon-512.png`,
  omitBackground: true,
});
await iconPage.close();

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("https://www.kakurosolver.com/", { waitUntil: "networkidle" });
const decline = page.getByRole("button", { name: /Continue without personalised ads/i });
if ((await decline.count()) > 0) await decline.click();
await page.screenshot({ path: `${out}/kakuro-solver-home.png` });

const clue = page.getByRole("button", { name: /^Across clue \d/ }).first();
if ((await clue.count()) > 0) {
  await clue.click();
  await page.getByTestId("clue-panel").waitFor();
  await page.screenshot({ path: `${out}/kakuro-solver-clue-panel.png` });
}
await page.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto("https://www.kakurosolver.com/", { waitUntil: "networkidle" });
const mobileDecline = mobile.getByRole("button", { name: /Continue without personalised ads/i });
if ((await mobileDecline.count()) > 0) await mobileDecline.click();
await mobile.screenshot({ path: `${out}/kakuro-solver-mobile.png` });
await mobile.close();

await browser.close();
for (const file of fs.readdirSync(out)) {
  const stats = fs.statSync(`${out}/${file}`);
  console.log(`${file}: ${stats.size} bytes`);
}
