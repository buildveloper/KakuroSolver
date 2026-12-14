#!/usr/bin/env node
/**
 * Dec-14 Search Console coverage analysis.
 *
 * The supplied export (kakurosolver.com-Coverage-2026-12-14.zip) contains only
 * aggregate counts: 912 noindex, 899 redirect, 427 discovered-not-indexed.
 * There is no URL column, so per-pattern counts can only be derived from the
 * code and checked with live samples. This script never presents a derived
 * count as a GSC fact.
 *
 *   node scripts/seo/audit-coverage.mjs
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const OUT = join(root, "seo", "imports", "coverage-2026-12-14");
const CANONICAL = "https://www.kakurosolver.com";

function readCsv(name) {
  const text = readFileSync(join(OUT, name), "utf8");
  const [header, ...rows] = text.trim().split(/\r?\n/);
  const columns = header.split(",");
  return rows.map((row) => {
    const values = row.split(",");
    return Object.fromEntries(columns.map((column, index) => [column, values[index]]));
  });
}

const issues = readCsv("Critical issues.csv");
const issueCount = (reason) =>
  Number(issues.find((row) => row.Reason?.includes(reason))?.Pages ?? 0);

const counts = {
  noindex: issueCount("noindex"),
  redirect: issueCount("redirect"),
  discovered: issueCount("Discovered"),
};

const sitemapXml = readFileSync(join(OUT, "live-sitemap.xml"), "utf8");
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const sitemapSet = new Set(sitemapUrls);
const linkIndex = JSON.parse(readFileSync(join(OUT, "internal-links.json"), "utf8"));
const linkedPaths = new Set(Object.keys(linkIndex));

const locales = readdirSync(join(root, "messages"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const localeSet = new Set(locales);

const seoSource = readFileSync(join(root, "content", "articles", "seo.ts"), "utf8");
const articleSlugs = [...seoSource.matchAll(/^  "([a-z0-9-]+)": \{/gm)].map((match) => match[1]);
const pillarSlugs = ["how-to-solve-kakuro", "kakuro-combinations", "kakuro-techniques"];
const nonPillar = articleSlugs.filter((slug) => !pillarSlugs.includes(slug));

const learnSitemap = sitemapUrls.filter((url) => /\/learn\/[^/]+$/.test(new URL(url).pathname));
const pillarSitemap = sitemapUrls.filter((url) =>
  pillarSlugs.some((slug) => new URL(url).pathname === `/${slug}` || new URL(url).pathname.endsWith(`/${slug}`)),
);

const nonPillarNoindex = nonPillar.length * locales.length - learnSitemap.length;
const pillarNoindex = pillarSlugs.length * locales.length - pillarSitemap.length;
const aliasNoindex = pillarNoindex; // /learn/<pillar> copies
const utilityNoindex = 4 * locales.length;
const derivedNoindex = nonPillarNoindex + pillarNoindex + aliasNoindex + utilityNoindex;

function validSumCount() {
  let pairs = 0;
  for (let length = 2; length <= 9; length++) {
    const seen = new Set();
    for (let mask = 1; mask < 1 << 9; mask++) {
      let bits = 0;
      let sum = 0;
      for (let d = 1; d <= 9; d++) {
        if (mask & (1 << (d - 1))) {
          bits++;
          sum += d;
        }
      }
      if (bits === length) seen.add(sum);
    }
    pairs += seen.size;
  }
  return pairs;
}

const sumPages = validSumCount() * locales.length;

function isInternal(href) {
  try {
    const url = new URL(href, CANONICAL);
    return url.origin === CANONICAL ? `${url.pathname.replace(/\/$/, "") || "/"}` : null;
  } catch {
    return null;
  }
}

async function chain(startUrl) {
  const hops = [];
  let url = startUrl;
  for (let i = 0; i < 8; i++) {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
    const location = response.headers.get("location");
    hops.push({ url, status: response.status, location });
    if (!location) break;
    url = new URL(location, url).toString();
  }
  return hops;
}

async function inspect(url) {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) });
  const html = await response.text();
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1] ?? null;
  const robots = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i)?.[1] ?? null;
  const path = new URL(url).pathname.replace(/\/$/, "") || "/";
  return {
    url,
    status: response.status,
    finalUrl: response.url,
    canonical,
    robots,
    inSitemap: sitemapSet.has(url),
    linkedFrom: linkedPaths.has(path),
  };
}

const redirectSamples = [
  "http://kakurosolver.com/",
  "http://kakurosolver.com/ja",
  "https://kakurosolver.com/learn/four-cell-combinations",
  "http://www.kakurosolver.com/",
  "https://www.kakurosolver.com/en/ja",
  "https://www.kakurosolver.com/pricing",
  "https://www.kakurosolver.com/ja/pricing",
  "https://www.kakurosolver.com/refunds",
  "https://www.kakurosolver.com/ja/refunds",
  "https://www.kakurosolver.com/learn/four-cell-combinations/",
];

const noindexSamples = [
  "https://www.kakurosolver.com/ja/login",
  "https://www.kakurosolver.com/ar/learn/kakuro-vs-sudoku",
  "https://www.kakurosolver.com/puzzle/test",
];

const discoveredSamples = [
  "https://www.kakurosolver.com/kakuro-combinations/4/20",
  "https://www.kakurosolver.com/kakuro-combinations/3/8",
  "https://www.kakurosolver.com/ja/learn/kakuro-rules",
  "https://www.kakurosolver.com/learn/kakuro-solver-guide",
];

const redirects = [];
for (const url of redirectSamples) redirects.push({ url, hops: await chain(url) });
const noindex = [];
for (const url of noindexSamples) noindex.push(await inspect(url));
const discovered = [];
for (const url of discoveredSamples) discovered.push(await inspect(url));

const report = {
  generatedAt: new Date().toISOString(),
  publishedCounts: counts,
  limitation:
    "The supplied Dec-14 Coverage export has no URL column. The counts below are code-derived URL inventories, not GSC attribution.",
  sitemap: { urls: sitemapUrls.length, locales: locales.length },
  derived: {
    articleSlugs: articleSlugs.length,
    nonPillarArticles: nonPillar.length,
    nonPillarNoindex,
    pillarNoindex,
    aliasNoindex,
    utilityNoindex,
    derivedNoindex,
    sumPages,
    sumPagesInSitemap: 0,
  },
  redirects,
  noindexSamples: noindex,
  discoveredSamples: discovered,
};

writeFileSync(join(OUT, "coverage-summary.json"), JSON.stringify(report, null, 2));

const lines = [];
lines.push("# Dec-14 coverage analysis — derived patterns");
lines.push("");
lines.push("The supplied Coverage export has **no URL column**. Published counts:");
lines.push("");
lines.push("| Reason | Pages |");
lines.push("|---|---:|");
lines.push(`| Excluded by noindex | ${counts.noindex} |`);
lines.push(`| Page with redirect | ${counts.redirect} |`);
lines.push(`| Discovered — currently not indexed | ${counts.discovered} |`);
lines.push("");
lines.push("## Code-derived inventory (not a GSC attribution)");
lines.push("");
lines.push("| Pattern | URLs | Basis |");
lines.push("|---|---:|---|");
lines.push(`| Untranslated non-pillar article locales | ${nonPillarNoindex} | ${nonPillar.length} slugs × ${locales.length} locales − ${learnSitemap.length} sitemap article URLs |`);
lines.push(`| Untranslated top-level pillar locales | ${pillarNoindex} | 3 × ${locales.length} − ${pillarSitemap.length} sitemap pillar URLs |`);
lines.push(`| Untranslated /learn/<pillar> aliases | ${aliasNoindex} | same set as the top-level pillars |`);
lines.push(`| Utility pages (login/signup/stats/admin) | ${utilityNoindex} | 4 × ${locales.length} |`);
lines.push(`| **Derived noindex total** | **${derivedNoindex}** | excludes /puzzle/*, which is unbounded |`);
lines.push(`| Combination sum pages | ${sumPages} | ${validSumCount()} valid length/sum pairs × ${locales.length}; deliberately not in the sitemap |`);
lines.push("");
lines.push("## Redirect samples");
lines.push("");
lines.push("| Request | Chain | Final |");
lines.push("|---|---|---|");
for (const sample of redirects) {
  const chainText = sample.hops.map((hop) => `${hop.status} ${hop.url}`).join(" → ");
  const final = sample.hops[sample.hops.length - 1];
  lines.push(`| ${sample.url} | ${chainText} | ${final.status} ${final.url} |`);
}
lines.push("");
lines.push("## Live samples");
lines.push("");
lines.push("| URL | Status | Robots | Canonical | In sitemap | Linked internally |");
lines.push("|---|---:|---|---|---|---|");
for (const sample of [...noindex, ...discovered]) {
  lines.push(
    `| ${sample.url} | ${sample.status} | ${sample.robots ?? "—"} | ${sample.canonical ?? "—"} | ${sample.inSitemap ? "yes" : "no"} | ${sample.linkedFrom ? "yes" : "no"} |`,
  );
}
lines.push("");
lines.push("The redirect chain is a property of Vercel's domain configuration; the app's apex rule is 301 only when a request reaches Next directly.");
writeFileSync(join(OUT, "coverage-summary.md"), `${lines.join("\n")}\n`);

console.log(`published: noindex=${counts.noindex} redirect=${counts.redirect} discovered=${counts.discovered}`);
console.log(`derived noindex: ${derivedNoindex} (articles ${nonPillarNoindex}, pillars ${pillarNoindex}, aliases ${aliasNoindex}, utility ${utilityNoindex})`);
console.log(`sum pages not in sitemap: ${sumPages}`);
for (const sample of redirects) {
  console.log(`\n${sample.url}`);
  for (const hop of sample.hops) console.log(`  ${hop.status} ${hop.url}${hop.location ? ` -> ${hop.location}` : ""}`);
}
console.log(`\nwrote ${join(OUT, "coverage-summary.json")}`);
console.log(`wrote ${join(OUT, "coverage-summary.md")}`);
