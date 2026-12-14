#!/usr/bin/env node
/**
 * Crawl every URL in the live sitemap and verify:
 *   - the sitemap uses one host (https://www.kakurosolver.com)
 *   - every URL returns 200 without redirecting
 *   - every URL has an absolute self-referencing canonical
 *   - every URL is indexable (no noindex)
 *
 * Also records every internal link found, so the indexing audit can answer
 * "is this redirecting/noindexed URL linked from an indexable page?" without
 * another crawl.
 *
 *   node scripts/seo/audit-site.mjs
 *   node scripts/seo/audit-site.mjs https://www.kakurosolver.com
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ORIGIN = (process.argv[2] ?? "https://www.kakurosolver.com").replace(/\/$/, "");
const OUT = join(process.cwd(), "seo", "imports", "coverage-2026-12-14");
const CONCURRENCY = Number(process.env.AUDIT_CONCURRENCY ?? 8);
const LIMIT = Number(process.env.AUDIT_LIMIT ?? 0);

const stripSlash = (value) => value.replace(/\/+$/, "");
const pathOf = (value) => {
  const url = new URL(value);
  return `${url.pathname}${url.search}`;
};

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function firstMatch(html, patterns) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return decodeEntities(match[1].trim());
  }
  return null;
}

function extractTitle(html) {
  return firstMatch(html, [/<title[^>]*>([\s\S]*?)<\/title>/i]);
}

function extractCanonical(html) {
  return firstMatch(html, [
    /<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i,
    /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i,
  ]);
}

function extractRobots(html) {
  return firstMatch(html, [
    /<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["'][^>]*>/i,
    /<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']robots["'][^>]*>/i,
  ]);
}

function extractDescription(html) {
  return firstMatch(html, [
    /<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i,
    /<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i,
  ]);
}

function extractLinks(html) {
  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)) {
    links.push(decodeEntities(match[1].trim()));
  }
  return links;
}

async function get(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: { "user-agent": "kakurosolver-audit/1.0 (+https://www.kakurosolver.com)" },
        signal: AbortSignal.timeout(25_000),
      });
      const html = await response.text();
      return { response, html };
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

const sitemapResponse = await fetch(`${ORIGIN}/sitemap.xml`, {
  headers: { "user-agent": "kakurosolver-audit/1.0" },
  signal: AbortSignal.timeout(30_000),
});
if (!sitemapResponse.ok) {
  console.error(`sitemap fetch failed: ${sitemapResponse.status}`);
  process.exit(1);
}
const sitemapXml = await sitemapResponse.text();
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
  decodeEntities(match[1].trim()),
);
if (LIMIT > 0) sitemapUrls.length = Math.min(sitemapUrls.length, LIMIT);

const hosts = new Map();
for (const url of sitemapUrls) {
  const host = new URL(url).origin;
  hosts.set(host, (hosts.get(host) ?? 0) + 1);
}

const sitemapProblems = [];
for (const url of sitemapUrls) {
  const parsed = new URL(url);
  if (parsed.origin !== ORIGIN) sitemapProblems.push(`off-host: ${url}`);
  if (parsed.pathname !== "/" && parsed.pathname.endsWith("/")) sitemapProblems.push(`trailing slash: ${url}`);
  if (parsed.pathname === "/en" || parsed.pathname.startsWith("/en/")) sitemapProblems.push(`/en prefix: ${url}`);
  if (/\/(login|signup|stats|admin|puzzle)(\/|$)/.test(parsed.pathname)) {
    sitemapProblems.push(`private path: ${url}`);
  }
  if (/\/(pricing|refunds)(\/|$)/.test(parsed.pathname)) sitemapProblems.push(`legacy path: ${url}`);
}

console.log(`sitemap URLs: ${sitemapUrls.length}`);
console.log(`sitemap hosts: ${[...hosts.entries()].map(([host, count]) => `${host} (${count})`).join(", ")}`);
console.log(`sitemap structural problems: ${sitemapProblems.length}`);

const internalLinks = new Map();
const pages = [];

const results = await mapLimit(sitemapUrls, CONCURRENCY, async (url) => {
  try {
    const { response, html } = await get(url);
    const finalUrl = response.url || url;
    const finalPath = pathOf(finalUrl);
    const requestedPath = pathOf(url);
    const canonical = extractCanonical(html);
    const robots = extractRobots(html) ?? "";
    const title = extractTitle(html);
    const description = extractDescription(html);

    const redirected = finalPath !== requestedPath;
    const canonicalOk =
      canonical !== null && stripSlash(new URL(canonical, finalUrl).toString()) === stripSlash(url);
    const indexable = !/noindex/i.test(robots);

    for (const href of extractLinks(html)) {
      if (
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        continue;
      }
      let absolute;
      try {
        absolute = new URL(href, finalUrl);
      } catch {
        continue;
      }
      if (absolute.origin !== ORIGIN) continue;
      const key = stripSlash(`${absolute.pathname}${absolute.search}`);
      const sources = internalLinks.get(key) ?? [];
      if (!sources.includes(requestedPath)) sources.push(requestedPath);
      internalLinks.set(key, sources);
    }

    const problems = [];
    if (response.status !== 200) problems.push(`status ${response.status}`);
    if (redirected) problems.push(`redirected to ${finalPath}`);
    if (!canonical) problems.push("missing canonical");
    else if (!canonicalOk) problems.push(`canonical ${canonical}`);
    if (!indexable) problems.push(`robots: ${robots}`);

    return {
      url,
      status: response.status,
      finalUrl,
      redirected,
      canonical,
      canonicalOk,
      robots,
      indexable,
      title,
      titleLength: title?.length ?? null,
      description,
      descriptionLength: description?.length ?? null,
      problems,
    };
  } catch (error) {
    return { url, status: 0, problems: [`fetch failed: ${error.message}`] };
  }
});

pages.push(...results);

const aliasUrls = [
  `${ORIGIN}/learn/kakuro-combinations`,
  `${ORIGIN}/learn/how-to-solve-kakuro`,
  `${ORIGIN}/learn/kakuro-techniques`,
];
const aliases = [];
for (const url of aliasUrls) {
  try {
    const { response, html } = await get(url);
    const canonical = extractCanonical(html);
    aliases.push({
      url,
      status: response.status,
      canonical,
      expected: stripSlash(url.replace("/learn/", "/")),
      ok: canonical !== null && stripSlash(canonical) === stripSlash(url.replace("/learn/", "/")),
    });
  } catch (error) {
    aliases.push({ url, status: 0, error: error.message, ok: false });
  }
}

const failures = pages.filter((page) => page.problems.length > 0);
const overTitle = pages.filter((page) => (page.titleLength ?? 0) > 60);
const overDescription = pages.filter((page) => (page.descriptionLength ?? 0) > 155);
const aliasFailures = aliases.filter((alias) => !alias.ok);

console.log(`pages checked: ${pages.length}`);
console.log(`pages with problems: ${failures.length}`);
console.log(`titles over 60: ${overTitle.length}`);
console.log(`descriptions over 155: ${overDescription.length}`);
console.log(`pillar alias canonical failures: ${aliasFailures.length}`);
for (const failure of failures.slice(0, 20)) {
  console.log(`  ${failure.url}: ${failure.problems.join("; ")}`);
}

const linkIndex = Object.fromEntries(
  [...internalLinks.entries()].sort(([a], [b]) => a.localeCompare(b)),
);

mkdirSync(OUT, { recursive: true });
const report = {
  generatedAt: new Date().toISOString(),
  origin: ORIGIN,
  sitemap: {
    count: sitemapUrls.length,
    hosts: Object.fromEntries(hosts),
    problems: sitemapProblems,
  },
  summary: {
    checked: pages.length,
    failures: failures.length,
    titlesOver60: overTitle.length,
    descriptionsOver155: overDescription.length,
    aliasFailures: aliasFailures.length,
  },
  aliases,
  failures,
  overTitle: overTitle.map((page) => ({ url: page.url, title: page.title, length: page.titleLength })),
  overDescription: overDescription.map((page) => ({
    url: page.url,
    description: page.description,
    length: page.descriptionLength,
  })),
  pages,
};
writeFileSync(join(OUT, "canonical-audit.json"), JSON.stringify(report, null, 2));
writeFileSync(join(OUT, "internal-links.json"), JSON.stringify(linkIndex, null, 2));

console.log(`\nwrote ${join(OUT, "canonical-audit.json")}`);
console.log(`wrote ${join(OUT, "internal-links.json")}`);
process.exitCode = failures.length + sitemapProblems.length + aliasFailures.length > 0 ? 1 : 0;
