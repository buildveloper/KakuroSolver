/**
 * Normalises the Japanese name for Kakuro across the translated articles.
 *
 * ja.json uses three spellings for one puzzle: カクロー (245), カクロ (43) and
 * カックロ (5). カクロー is not the term; the extra long-vowel mark reads as a
 * different word. A reader clicking from the Japanese homepage into an article
 * sees the name change, which looks like a different product.
 *
 * Pure term substitution: no structural markdown is touched, so block counts,
 * heading counts and table rows are unchanged. Verified after the write.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const path = join(process.cwd(), "content", "articles", "i18n", "ja.json");
const before = readFileSync(path, "utf8");

const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;

const shape = (text: string) => ({
  blocks: (text.match(/^\|/gm) ?? []).length,
  h2: (text.match(/^## /gm) ?? []).length,
  faq: count(text, /"question":/g),
});

const shapeBefore = shape(before);
const correctBefore = count(before, /カックロ/g);
const longBefore = count(before, /カクロー/g);
const shortBefore = count(before, /カクロ/g) - longBefore;

const after = before.replace(/カクロー/g, "カックロ").replace(/カクロ/g, "カックロ");

if (/カクロ/.test(after)) throw new Error("a カクロ spelling survived");

const shapeAfter = shape(after);
for (const key of Object.keys(shapeBefore) as (keyof typeof shapeBefore)[]) {
  if (shapeBefore[key] !== shapeAfter[key]) {
    throw new Error(`${key} changed: ${shapeBefore[key]} -> ${shapeAfter[key]}`);
  }
}

const correctAfter = count(after, /カックロ/g);
const expected = correctBefore + longBefore + shortBefore;
if (correctAfter !== expected) {
  throw new Error(`expected ${expected} カックロ forms, found ${correctAfter}`);
}

const parsed = JSON.parse(after) as Record<string, unknown>;
if (Object.keys(parsed).length !== Object.keys(JSON.parse(before)).length) {
  throw new Error("article count changed");
}

writeFileSync(path, after, "utf8");
console.log(
  `ja.json: カックロ ${correctBefore}, カクロー ${longBefore}, カクロ ${shortBefore} -> カックロ ${correctAfter}`,
);
console.log(`structure unchanged: ${JSON.stringify(shapeAfter)}`);
