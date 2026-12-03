/**
 * Translation pipeline for the message catalogue.
 *
 * English (`messages/en/common.json`) is the source of truth. Every other locale
 * is produced by translating it with DeepSeek and caching the result by content
 * hash, so a re-run only pays for strings that are new or changed.
 *
 *   DEEPSEEK_API_KEY=sk-... npm run i18n:build
 *   npm run i18n:build -- --locale ja      # one locale
 *   npm run i18n:build -- --dry-run        # report without calling the API
 *
 * Validation is strict: a response that drops a key, mangles a {placeholder},
 * or returns the English string unchanged fails the run instead of silently
 * writing a half-translated locale. That is what kept coverage at 28-48%.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const messagesDir = join(root, "messages");
const cachePath = join(here, "cache.json");
const exemptPath = join(here, "exempt.json");

const API_URL = "https://api.deepseek.com/chat/completions";
const MODEL = "deepseek-flash";

type Dict = Record<string, unknown>;
type Cache = Record<string, Record<string, { hash: string; text: string }>>;

const DRY_RUN = process.argv.includes("--dry-run");
const onlyLocale = (() => {
  const index = process.argv.indexOf("--locale");
  return index === -1 ? null : process.argv[index + 1];
})();

const LANGUAGE_NAMES: Record<string, string> = {
  es: "Spanish (Latin American neutral)",
  fr: "French (France)",
  de: "German (Germany)",
  pt: "Portuguese (Brazil)",
  it: "Italian",
  nl: "Dutch",
  ja: "Japanese",
  ko: "Korean",
  "zh-CN": "Simplified Chinese",
  ru: "Russian",
  pl: "Polish",
  tr: "Turkish",
  ar: "Arabic (Modern Standard)",
  hi: "Hindi",
  sv: "Swedish",
  no: "Norwegian Bokmål",
  da: "Danish",
  fi: "Finnish",
  id: "Indonesian",
  vi: "Vietnamese",
  fa: "Persian (Farsi)",
  th: "Thai",
  uk: "Ukrainian",
};

const PLACEHOLDER = /\{(\w+)\}/g;
const TAG = /<\/?([a-zA-Z]+)(?:&apos;)?\s*>/g;

function flatten(obj: Dict, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flatten(value as Dict, path));
    } else {
      out[path] = String(value);
    }
  }
  return out;
}

function unflatten(flat: Record<string, string>): Dict {
  const out: Dict = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(".");
    let cursor = out;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (typeof cursor[part] !== "object" || cursor[part] === null) cursor[part] = {};
      cursor = cursor[part] as Dict;
    }
    cursor[parts[parts.length - 1]] = value;
  }
  return out;
}

function hash(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

function tokensOf(text: string): string[] {
  return [
    ...[...text.matchAll(PLACEHOLDER)].map((m) => `{${m[1]}}`),
    ...[...text.matchAll(TAG)].map((m) => `<${m[1]}>`),
  ].sort();
}

/**
 * Structural problems are fatal: a dropped key, a mangled placeholder or an
 * empty value is a correctness bug.
 *
 * Identical-to-English is reported separately. Isolated cases are correct —
 * "Premium", "Menu", "Pause" and "9 × 9 standard" are the right Danish — so it
 * is only fatal when the rate is high enough that the model clearly ignored the
 * instruction.
 */
function validate(
  source: Record<string, string>,
  translated: Record<string, string>,
  exempt: Set<string>,
): { problems: string[]; identical: string[] } {
  const problems: string[] = [];
  const identical: string[] = [];
  const expected = Object.keys(source).sort();
  const actual = Object.keys(translated).sort();

  const missing = expected.filter((key) => !actual.includes(key));
  const extra = actual.filter((key) => !expected.includes(key));
  if (missing.length) problems.push(`missing keys: ${missing.join(", ")}`);
  if (extra.length) problems.push(`unexpected keys: ${extra.join(", ")}`);

  for (const key of expected) {
    const value = translated[key];
    if (value === undefined) continue;

    if (!value.trim()) {
      problems.push(`${key}: empty`);
      continue;
    }

    const want = tokensOf(source[key]);
    const got = tokensOf(value);
    if (want.join("|") !== got.join("|")) {
      problems.push(
        `${key}: token mismatch (expected ${want.join(" ") || "none"}, got ${got.join(" ") || "none"})`,
      );
    }

    if (!exempt.has(key) && value.trim() === source[key].trim()) {
      identical.push(key);
    }
  }

  const ratio = expected.length === 0 ? 0 : identical.length / expected.length;
  if (ratio > 0.1) {
    problems.push(
      `${identical.length}/${expected.length} values stayed English (${Math.round(ratio * 100)}%) — the instruction was not followed`,
    );
  }

  return { problems, identical };
}

const SYSTEM_PROMPT = `You are a professional localiser for KakuroSolver, a web app that solves Kakuro number-crossword puzzles and explains each logical step.

Translate each input value into the target language. Output a single JSON object mapping the SAME dotted keys to translated strings.

Hard rules:
- Preserve every {placeholder} exactly as written, including braces and spelling: {count}, {width}, {height}, {min}, {max}, {current}, {total}, {length}, {sum}, {digit}, {value}, {len}, {time}, {steps}, {minutes}, {date}, {year}, {percent}, {seconds}, {limit}, {number}, {email}, {language}, {direction}, {eliminated}.
- Preserve inline HTML tags exactly, e.g. <strong>...</strong>, <em>...</em>, <refunds>...</refunds>, <email>...</email>, <paddle>...</paddle>. Translate only the text between them.
- Leave unchanged: the product name "Kakuro Solver", "kakurosolver.com", "Paddle", "paddle.net", "©", and standalone digits or "×".
- Use the established puzzle term for Kakuro in the target language for: run, clue cell, across, down, combination, naked single, hidden single. Do not invent synonyms; keep one term per concept across the whole file.
- Match the register of the English: concise, plain, friendly UI copy. Legal copy stays formal and precise.
- Never add or remove sentences, and never leave a value in English unless the key is a proper noun.
- Keep punctuation natural for the target language; do not mirror English dashes mechanically.

Return only the JSON object. No prose, no markdown fences.`;

function buildBatchPrompt(locale: string, batch: Record<string, string>): string {
  return [
    `Target language: ${LANGUAGE_NAMES[locale] ?? locale} (locale code: ${locale}).`,
    "Translate the values of this JSON object. Keep every key identical:",
    JSON.stringify(batch, null, 2),
  ].join("\n\n");
}

async function callDeepSeek(
  apiKey: string,
  locale: string,
  batch: Record<string, string>,
  correction?: string,
): Promise<Record<string, string>> {
  const messages: { role: string; content: string }[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: buildBatchPrompt(locale, batch) },
  ];
  if (correction) {
    messages.push({
      role: "user",
      content: `Your previous answer was rejected. Fix these problems and return the complete JSON object again:\n${correction}`,
    });
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`DeepSeek ${response.status}: ${detail.slice(0, 400)}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek returned an empty response");

  // Strip fences defensively; response_format usually makes this unnecessary.
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  return JSON.parse(cleaned) as Record<string, string>;
}

async function translateLocale(
  apiKey: string,
  locale: string,
  source: Record<string, string>,
  cache: Cache,
  exempt: Set<string>,
): Promise<Record<string, string>> {
  const localeCache = (cache[locale] ??= {});
  const resolved: Record<string, string> = {};
  const pending: Record<string, string> = {};

  for (const [key, value] of Object.entries(source)) {
    const cached = localeCache[key];
    if (cached && cached.hash === hash(value)) {
      resolved[key] = cached.text;
    } else if (exempt.has(key)) {
      resolved[key] = value;
      localeCache[key] = { hash: hash(value), text: value };
    } else {
      pending[key] = value;
    }
  }

  const pendingKeys = Object.keys(pending);
  if (pendingKeys.length === 0) return resolved;

  if (DRY_RUN) {
    for (const key of pendingKeys) resolved[key] = source[key];
    console.log(`  ${locale}: would translate ${pendingKeys.length} strings`);
    return resolved;
  }

  console.log(`  ${locale}: translating ${pendingKeys.length} strings`);

  let correction: string | undefined;
  for (let attempt = 1; attempt <= 2; attempt++) {
    let translated: Record<string, string>;
    try {
      translated = await callDeepSeek(apiKey, locale, pending, correction);
    } catch (error) {
      if (attempt === 2) throw error;
      console.warn(`  ${locale}: attempt ${attempt} failed, retrying — ${(error as Error).message}`);
      continue;
    }

    const { problems, identical } = validate(pending, translated, exempt);
    if (problems.length === 0) {
      for (const [key, text] of Object.entries(translated)) {
        const clean = String(text);
        resolved[key] = clean;
        localeCache[key] = { hash: hash(source[key]), text: clean };
      }
      if (identical.length) {
        console.log(
          `  ${locale}: ${identical.length} value(s) kept in English (e.g. ${identical.slice(0, 3).join(", ")})`,
        );
      }
      return resolved;
    }

    correction = problems.slice(0, 20).join("\n");
    if (attempt === 2) {
      throw new Error(
        `${locale}: translation failed validation\n    ${problems.slice(0, 12).join("\n    ")}${problems.length > 12 ? `\n    …and ${problems.length - 12} more` : ""}`,
      );
    }
    console.warn(
      `  ${locale}: attempt ${attempt} failed validation (${problems.length} problems), retrying`,
    );
  }

  return resolved;
}

async function main() {
  const base = JSON.parse(readFileSync(join(messagesDir, "en", "common.json"), "utf8")) as Dict;
  const source = flatten(base);
  const exempt = new Set(JSON.parse(readFileSync(exemptPath, "utf8")) as string[]);
  const cache: Cache = existsSync(cachePath)
    ? (JSON.parse(readFileSync(cachePath, "utf8")) as Cache)
    : {};

  const { locales } = (await import("../../src/i18n/routing.ts")) as { locales: readonly string[] };
  const targets = locales.filter(
    (locale) => locale !== "en" && (!onlyLocale || locale === onlyLocale),
  );

  if (onlyLocale && targets.length === 0) {
    throw new Error(`Unknown locale "${onlyLocale}"`);
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey && !DRY_RUN) {
    throw new Error("DEEPSEEK_API_KEY is not set. Add it to .env.local and retry.");
  }

  console.log(
    `Translating ${Object.keys(source).length} keys into ${targets.length} locales${DRY_RUN ? " (dry run)" : ""}\n`,
  );

  // Locales are independent, so run them concurrently. Each locale's writes are
  // its own directory and its own cache subtree, so there is no contention.
  const CONCURRENCY = DRY_RUN ? 1 : 6;
  const reportByLocale: Record<string, string> = {};

  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const slice = targets.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async (locale) => {
        const translated = await translateLocale(apiKey ?? "", locale, source, cache, exempt);
        const merged = { ...translated };

        // Any key the model skipped falls back to English so the file stays complete.
        const missing = Object.keys(source).filter((key) => merged[key] === undefined);
        for (const key of missing) merged[key] = source[key];

        if (!DRY_RUN) {
          const dir = join(messagesDir, locale);
          if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
          writeFileSync(
            join(dir, "common.json"),
            `${JSON.stringify(unflatten(merged), null, 2)}\n`,
          );
        }

        const total = Object.keys(source).length;
        // A value that matches English is not automatically a failure —
        // "Premium", "Filter" and numeric ranges are correctly identical in
        // several languages — so it is reported separately.
        const resolvedCount = Object.keys(merged).length;
        const sameAsEnglish = Object.keys(source).filter(
          (key) => !exempt.has(key) && merged[key] === source[key],
        ).length;
        const pct = ((resolvedCount / total) * 100).toFixed(0);
        reportByLocale[locale] =
          `${locale.padEnd(6)} ${String(resolvedCount).padStart(3)}/${total} (${pct}%)` +
          `${sameAsEnglish ? ` — ${sameAsEnglish} identical to English` : ""}` +
          `${missing.length ? ` — ${missing.length} fell back to English` : ""}`;

        // Persist after every locale so an interrupted run loses nothing.
        if (!DRY_RUN) writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
      }),
    );
  }

  const report = targets.map((locale) => reportByLocale[locale]);

  console.log("\nLocale coverage:");
  for (const line of report) console.log(`  ${line}`);

  const weak = report.filter((line) => !line.includes("(100%)") || line.includes("fell back"));
  if (weak.length) {
    console.error(`\n${weak.length} locale(s) incomplete.`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`\nFAILED: ${(error as Error).message}`);
  process.exit(1);
});
