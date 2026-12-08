/**
 * Normalises the Japanese name for Kakuro in the message catalogue.
 *
 * The file contains two machine-translated spellings alongside the correct
 * カックロ: カクロ (missing the small ッ) and カクロー (an extra long-vowel mark
 * the term does not have). A reader therefore sees different words for the
 * same puzzle on different pages.
 *
 * Scope is the UI catalogue only. The article corpus has the same variance,
 * but rewriting 30 translated articles is a separate editorial decision and is
 * reported rather than performed.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const path = join(process.cwd(), "messages", "ja", "common.json");
const before = readFileSync(path, "utf8");

const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;
const correctBefore = count(before, /カックロ/g);
const longBefore = count(before, /カクロー/g);
const shortBefore = count(before, /カクロ/g) - longBefore; // カクロー contains カクロ

// カックロ never contains カクロ (the ッ separates them), so the two passes
// cannot double-apply.
const after = before.replace(/カクロー/g, "カックロ").replace(/カクロ/g, "カックロ");

if (/カクロ/.test(after)) {
  throw new Error("a カクロ spelling survived the replacement");
}

const correctAfter = count(after, /カックロ/g);
const expected = correctBefore + longBefore + shortBefore;
if (correctAfter !== expected) {
  throw new Error(`expected ${expected} カックロ forms, found ${correctAfter}`);
}

writeFileSync(path, after, "utf8");
console.log(
  `messages/ja/common.json: カックロ ${correctBefore}, カクロー ${longBefore}, カクロ ${shortBefore} -> ${correctAfter} カックロ`,
);
