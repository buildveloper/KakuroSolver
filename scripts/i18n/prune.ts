/**
 * Prunes keys from every messages/<locale>/common.json that no longer exist in
 * English, so the catalogues stay structurally identical after the site goes
 * free. Run before `npm run i18n:build`, which then translates only the new
 * keys (the cache makes that cheap).
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const messagesDir = join(root, "messages");

type Dict = Record<string, unknown>;

function flatten(obj: Dict, prefix = ""): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flatten(value as Dict, path));
    } else {
      out[path] = value;
    }
  }
  return out;
}

function unflatten(flat: Record<string, unknown>): Dict {
  const out: Dict = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(".");
    let cursor = out;
    for (const part of parts.slice(0, -1)) {
      if (typeof cursor[part] !== "object" || cursor[part] === null) cursor[part] = {};
      cursor = cursor[part] as Dict;
    }
    cursor[parts[parts.length - 1]] = value;
  }
  return out;
}

const english = flatten(
  JSON.parse(readFileSync(join(messagesDir, "en", "common.json"), "utf8")) as Dict,
);
const englishKeys = new Set(Object.keys(english));

const localeDirs = readdirSync(messagesDir).filter((name) => name !== "en");
let touched = 0;

for (const locale of localeDirs) {
  const file = join(messagesDir, locale, "common.json");
  const raw = JSON.parse(readFileSync(file, "utf8")) as Dict;
  const flat = flatten(raw);

  const kept: Record<string, unknown> = {};
  let removed = 0;
  for (const [key, value] of Object.entries(flat)) {
    if (englishKeys.has(key)) kept[key] = value;
    else removed++;
  }

  if (removed === 0) continue;
  writeFileSync(file, `${JSON.stringify(unflatten(kept), null, 2)}\n`);
  console.log(`${locale.padEnd(6)} removed ${removed}`);
  touched++;
}

console.log(`\npruned ${touched} locale file(s)`);
