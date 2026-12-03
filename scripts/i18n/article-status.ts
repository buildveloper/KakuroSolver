/**
 * Reports which articles are translated per locale.
 *
 *   npm run i18n:article-status
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const outDir = join(root, "content", "articles", "i18n");

const source = JSON.parse(readFileSync(join(here, "articles-en.json"), "utf8")) as {
  slug: string;
}[];
const total = source.length;

const { locales } = (await import("../../src/i18n/routing.ts")) as { locales: readonly string[] };

const files = new Set(
  existsSync(outDir)
    ? readdirSync(outDir)
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.replace(/\.json$/, ""))
    : [],
);

let done = 0;
let expected = 0;
for (const locale of locales) {
  expected += total;
  if (locale === "en") {
    done += total;
    continue;
  }
  if (!files.has(locale)) {
    console.log(`${locale.padEnd(6)}   0/${total}`);
    continue;
  }
  const file = JSON.parse(readFileSync(join(outDir, `${locale}.json`), "utf8")) as Record<
    string,
    unknown
  >;
  const count = Object.keys(file).length;
  done += count;
  console.log(`${locale.padEnd(6)} ${String(count).padStart(3)}/${total}`);
}

console.log(`\ntotal ${done}/${expected} (${Math.round((done / expected) * 100)}%)`);
