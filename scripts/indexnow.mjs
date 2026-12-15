/**
 * IndexNow submission.
 *
 * Pushes every indexable URL to api.indexnow.org, which fans out to Bing,
 * Yandex, Seznam and Naver. Google does not participate — use Search Console
 * for that.
 *
 *   npm run indexnow -- --dry-run     # print the payload, send nothing
 *   npm run indexnow                  # submit
 *   npm run indexnow -- --url=https://www.kakurosolver.com/ja
 *
 * Run after each deploy that changes content. ~1,000 URLs is one request;
 * the protocol accepts up to 10,000 per POST.
 */

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

const KEY = "bfe740d0826948ae85ce67d8fce55c72";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const DRY_RUN = process.argv.includes("--dry-run");
const singleUrl = (() => {
  const arg = process.argv.find((value) => value.startsWith("--url="));
  return arg ? arg.slice("--url=".length) : null;
})();

const { SITE_URL, buildUrls } = loadSiteConfig();

/**
 * Mirrors `src/app/sitemap.ts` and `src/app/robots.ts`. The app modules use
 * bundler-style extensionless imports that Node's ESM resolver cannot follow,
 * so the small lists are restated here. `tests/unit/indexnow.test.ts` keeps
 * them in sync with the real sitemap.
 */
function canonicalOrigin(value) {
  const clean = value.replace(/\/$/, "");
  try {
    const url = new URL(clean);
    if (url.hostname === "kakurosolver.com" || url.hostname === "www.kakurosolver.com") {
      return "https://www.kakurosolver.com";
    }
  } catch {
    // Keep non-URL values intact; the default below is valid.
  }
  return clean;
}

function loadSiteConfig() {
  const base = canonicalOrigin(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kakurosolver.com",
  );

  const STATIC_PATHS = [
    "",
    "/daily-kakuro",
    "/practice",
    "/world",
    "/tools",
    "/kakuro-combinations",
    "/how-to-solve-kakuro",
    "/kakuro-techniques",
    "/learn",
    "/leaderboards",
    "/sponsor",
    "/contact",
    "/privacy",
    "/terms",
  ];

  // Mirrors COMBINATION_LENGTHS in src/app/sitemap.ts.
  const COMBINATION_LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9];

  // Routes that are noindex or disallowed in robots.ts.
  const EXCLUDED = ["/stats", "/login", "/signup", "/puzzle"];

  // These articles canonicalise to a top-level URL already in STATIC_PATHS.
  const CANONICAL_ARTICLE_SLUGS = new Set([
    "kakuro-combinations",
    "how-to-solve-kakuro",
    "kakuro-techniques",
  ]);

  // Top-level pillar URLs are submitted only for locales with real translated
  // prose; the others serve the English body with noindex.
  const PILLAR_SLUGS = {
    "/kakuro-combinations": "kakuro-combinations",
    "/how-to-solve-kakuro": "how-to-solve-kakuro",
    "/kakuro-techniques": "kakuro-techniques",
  };

  const locales = readLocales();
  const slugs = readArticleSlugs();
  const translated = readTranslatedLocales();

  const localized = (path, locale) =>
    locale === "en" ? `${base}${path}` : `${base}/${locale}${path}`;

  const buildUrls = () => {
    const urls = [];
    for (const path of STATIC_PATHS) {
      if (EXCLUDED.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) continue;
      if (PILLAR_SLUGS[path]) continue;
      for (const locale of locales) urls.push(localized(path, locale));
    }
    for (const [path, slug] of Object.entries(PILLAR_SLUGS)) {
      for (const locale of ["en", ...(translated[slug] ?? [])]) {
        urls.push(localized(path, locale));
      }
    }
    for (const slug of slugs) {
      if (CANONICAL_ARTICLE_SLUGS.has(slug)) continue;

      // Only locales that actually serve a translation. The rest render the
      // English article under a noindex tag, and IndexNow drops those anyway.
      for (const locale of ["en", ...(translated[slug] ?? [])]) {
        urls.push(localized(`/learn/${slug}`, locale));
      }
    }
    for (const length of COMBINATION_LENGTHS) {
      for (const locale of locales) urls.push(localized(`/kakuro-combinations/${length}`, locale));
    }
    return urls;
  };

  return { SITE_URL: base, buildUrls };
}

/** Reads the authoritative locale list from `src/i18n/routing.ts`. */
function readLocales() {
  const source = readFileSync(join(root, "src", "i18n", "routing.ts"), "utf8");
  const block = /export const locales = \[([\s\S]*?)\] as const;/.exec(source);
  if (!block) throw new Error("Could not read the locale list from src/i18n/routing.ts");
  return [...block[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
}

/** Reads article slugs from `content/articles/meta.ts`. */
function readArticleSlugs() {
  const source = readFileSync(join(root, "content", "articles", "meta.ts"), "utf8");
  return [...source.matchAll(/^\s{4}slug:\s*"([^"]+)",/gm)].map((match) => match[1]);
}

/**
 * slug → locales with real translated prose, read straight from the generated
 * JSON. Mirrors `translatedLocalesFor()` in src/lib/articles-i18n.ts but without
 * the app's module graph, which bare Node cannot resolve.
 */
function readTranslatedLocales() {
  const dir = join(root, "content", "articles", "i18n");
  const bySlug = {};
  for (const locale of readLocales()) {
    let file;
    try {
      file = JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8"));
    } catch {
      continue;
    }
    for (const [slug, translation] of Object.entries(file)) {
      if (String(translation?.body ?? "").trim()) (bySlug[slug] ??= []).push(locale);
    }
  }
  return bySlug;
}

const KEY_FILE = `${SITE_URL}/${KEY}.txt`;

async function verifyKeyFile() {
  const local = join(root, "public", `${KEY}.txt`);
  let contents;
  try {
    contents = readFileSync(local, "utf8").trim();
  } catch {
    throw new Error(`Key file missing at public/${KEY}.txt`);
  }
  if (contents !== KEY) {
    throw new Error(
      `Key file must contain exactly "${KEY}" but contains "${contents.slice(0, 80)}"`,
    );
  }
  return KEY_FILE;
}

async function main() {
  const urlList = singleUrl ? [singleUrl] : buildUrls();
  const keyLocation = await verifyKeyFile();

  // IndexNow rejects the whole batch with 422 if any URL's host differs from the
  // key host, so this is checked before sending rather than diagnosed after.
  const host = new URL(SITE_URL).host;
  const foreign = urlList.filter((url) => new URL(url).host !== host);
  if (foreign.length) {
    throw new Error(
      `${foreign.length} URL(s) do not match the key host ${host}, e.g. ${foreign[0]}`,
    );
  }

  const payload = { host, key: KEY, keyLocation, urlList };

  if (DRY_RUN) {
    console.log(`Dry run — would submit ${urlList.length} URL(s) to ${ENDPOINT}\n`);
    console.log(`host:        ${host}`);
    console.log(`keyLocation: ${keyLocation}`);
    console.log(`first:       ${urlList[0]}`);
    console.log(`last:        ${urlList[urlList.length - 1]}`);
    return;
  }

  console.log(`Submitting ${urlList.length} URL(s) to IndexNow…`);

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const meaning = {
    200: "OK — URLs submitted",
    202: "Accepted — key validation pending",
    400: "Bad request — malformed body",
    403: "Forbidden — key file missing or key not found in it",
    422: "Unprocessable — a URL host does not match the key host",
    429: "Too many requests — rate limited",
  }[response.status];

  console.log(`HTTP ${response.status}${meaning ? ` — ${meaning}` : ""}`);
  if (!response.ok) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`\nFAILED: ${error.message}`);
  process.exit(1);
});
