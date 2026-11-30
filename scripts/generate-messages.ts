import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const messagesDir = join(root, "messages");
const base = JSON.parse(readFileSync(join(messagesDir, "en", "common.json"), "utf8"));

type Dict = Record<string, unknown>;

function deepMerge(target: Dict, source: Dict): Dict {
  const out: Dict = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof out[key] === "object" &&
      out[key] !== null &&
      !Array.isArray(out[key])
    ) {
      out[key] = deepMerge(out[key] as Dict, value as Dict);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function flatten(obj: Dict, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...flatten(value as Dict, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

function get(obj: Dict, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object") return (acc as Dict)[part];
    return undefined;
  }, obj);
}

const part1 = JSON.parse(readFileSync(join(root, "scripts", "translations-part1.json"), "utf8"));
const part2 = JSON.parse(readFileSync(join(root, "scripts", "translations-part2.json"), "utf8"));
const translations: Record<string, Dict> = { ...part1, ...part2 };

const LOCALES = [
  "en", "es", "fr", "de", "pt", "it", "nl", "ja", "ko", "zh-CN",
  "ru", "pl", "tr", "ar", "hi", "sv", "no", "da", "fi", "id", "vi",
];

const baseKeys = flatten(base);
const report: string[] = [];

for (const locale of LOCALES) {
  const dir = join(messagesDir, locale);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  if (locale === "en") {
    writeFileSync(join(dir, "common.json"), JSON.stringify(base, null, 2) + "\n");
    report.push(`${locale.padEnd(6)} base (${baseKeys.length} keys)`);
    continue;
  }

  const overlay = translations[locale];
  if (!overlay) {
    throw new Error(`Missing translation dictionary for ${locale}`);
  }

  const merged = deepMerge(base, overlay);
  const mergedKeys = new Set(flatten(merged));
  const missing = baseKeys.filter((key) => !mergedKeys.has(key));
  const translated = baseKeys.filter((key) => {
    const value = get(overlay, key);
    return value !== undefined;
  });

  writeFileSync(join(dir, "common.json"), JSON.stringify(merged, null, 2) + "\n");

  const pct = ((translated.length / baseKeys.length) * 100).toFixed(0);
  report.push(
    `${locale.padEnd(6)} ${String(translated.length).padStart(3)}/${baseKeys.length} localized (${pct}%)${missing.length ? ` — missing ${missing.length}` : ""}`,
  );
}

console.log("Generated locale files:");
for (const line of report) console.log("  " + line);
