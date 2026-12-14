#!/usr/bin/env node
/**
 * Host canonicalisation audit.
 *
 * Prints the real redirect chain for the four host forms on representative
 * paths. Vercel answers the domain-level redirects before the app, so the
 * status code is 308 even though `next.config.ts` uses 301 for self-hosting.
 * This script reports what is actually served; it does not pretend the host
 * redirect is a 301 when it is not.
 *
 *   node scripts/seo/audit-hosts.mjs
 *   node scripts/seo/audit-hosts.mjs https://www.kakurosolver.com
 */
const CANONICAL = "https://www.kakurosolver.com";
const BASE = (process.argv[2] ?? CANONICAL).replace(/\/$/, "");
const PATHS = ["/", "/ja", "/learn/four-cell-combinations", "/kakuro-combinations/3/8"];

const forms = [
  ["http-apex", "http://kakurosolver.com"],
  ["https-apex", "https://kakurosolver.com"],
  ["http-www", "http://www.kakurosolver.com"],
  ["https-www", CANONICAL],
];

async function chain(startUrl) {
  const hops = [];
  let url = startUrl;
  for (let i = 0; i < 8; i++) {
    let response;
    try {
      response = await fetch(url, { redirect: "manual", method: "GET" });
    } catch (error) {
      hops.push({ url, status: "ERR", location: String(error) });
      break;
    }
    const location = response.headers.get("location");
    hops.push({ url, status: response.status, location });
    if (!location) break;
    url = new URL(location, url).toString();
  }
  return hops;
}

function pathOf(value) {
  try {
    const url = new URL(value);
    return `${url.pathname}${url.search}`;
  } catch {
    return value;
  }
}

let failures = 0;
const rows = [];

for (const [label, origin] of forms) {
  for (const path of PATHS) {
    const start = `${origin}${path}`;
    const hops = await chain(start);
    const final = hops[hops.length - 1];
    const expectedPath = path;
    const finalPath = pathOf(final.url);
    const ok =
      final.status === 200 &&
      final.url.startsWith(`${BASE}`) &&
      (path === "/" ? finalPath === "/" : finalPath === expectedPath);
    if (!ok) failures++;
    rows.push({ label, path, start, hops, final: final.status, ok });
    console.log(`\n${label} ${path}${ok ? "" : "  <-- MISMATCH"}`);
    for (const hop of hops) {
      console.log(`  ${hop.status} ${hop.url}${hop.location ? ` -> ${hop.location}` : ""}`);
    }
    console.log(`  hops=${hops.length} final=${final.status} path=${finalPath}`);
  }
}

const selfRedirects = rows.filter((row) =>
  row.hops.some((hop) => hop.location && hop.location.replace(/\/$/, "") === hop.url.replace(/\/$/, "")),
);
if (selfRedirects.length > 0) {
  failures += selfRedirects.length;
  console.log(`\nSELF-REDIRECT LOOPS: ${selfRedirects.length}`);
}

console.log(`\nBASE=${BASE}`);
console.log(`paths checked=${rows.length} mismatches=${failures}`);
process.exitCode = failures > 0 ? 1 : 0;
