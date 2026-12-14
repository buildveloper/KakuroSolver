#!/usr/bin/env node
/**
 * Mobile snippet audit from the live crawl.
 *
 * Google truncates titles and descriptions by pixel width on a phone. That
 * width cannot be reproduced locally (it depends on Google's font and layout),
 * so this checks the published limits used by the project (60 / 155 characters)
 * and groups the overages by URL template. The report labels the 60/155 check
 * as a character proxy, not a SERP screenshot.
 *
 *   node scripts/seo/audit-snippets.mjs
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const OUT = join(root, "seo", "imports", "coverage-2026-12-14");
const audit = JSON.parse(readFileSync(join(OUT, "canonical-audit.json"), "utf8"));
const locales = readdirSync(join(root, "messages"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort((a, b) => b.length - a.length);

function templateOf(value) {
  let path = new URL(value).pathname;
  for (const locale of locales) {
    if (path === `/${locale}` || path.startsWith(`/${locale}/`)) {
      path = path.slice(locale.length + 1) || "/";
      break;
    }
  }
  return path
    .replace(/\/kakuro-combinations\/\d+\/\d+$/, "/kakuro-combinations/N/S")
    .replace(/\/kakuro-combinations\/\d+$/, "/kakuro-combinations/N");
}

function group(items, label) {
  const groups = new Map();
  for (const item of items) {
    const template = templateOf(item.url);
    const group = groups.get(template) ?? { template, count: 0, max: 0, examples: [] };
    group.count++;
    group.max = Math.max(group.max, item.length);
    if (group.examples.length < 2) group.examples.push({ url: item.url, length: item.length, text: item[label] });
    groups.set(template, group);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || b.max - a.max);
}

const doubleBrand = audit.pages.filter((page) => {
  const matches = page.title?.match(/Kakuro Solver/gi) ?? [];
  return matches.length > 1;
});

const titleGroups = group(audit.overTitle, "title");
const descriptionGroups = group(audit.overDescription, "description");

const report = {
  generatedAt: new Date().toISOString(),
  checked: audit.summary.checked,
  limits: { title: 60, description: 155 },
  over: {
    titles: audit.summary.titlesOver60,
    descriptions: audit.summary.descriptionsOver155,
    doubleBrand: doubleBrand.length,
  },
  titleGroups,
  descriptionGroups,
  doubleBrand,
};

writeFileSync(join(OUT, "snippets.json"), JSON.stringify(report, null, 2));

const lines = [];
lines.push("# Mobile snippet audit");
lines.push("");
lines.push(`Checked ${audit.summary.checked} live sitemap URLs. This is a character check against the project limits (title 60, description 155), not a Google SERP screenshot; Google truncates by pixel width at 375px.`);
lines.push("");
lines.push(`- Titles over 60: **${audit.summary.titlesOver60}**`);
lines.push(`- Descriptions over 155: **${audit.summary.descriptionsOver155}**`);
lines.push(`- Titles repeating the brand: **${doubleBrand.length}**`);
lines.push("");
lines.push("## Titles over 60 by template");
lines.push("");
lines.push("| Template | URLs | Longest | Example |");
lines.push("|---|---:|---:|---|");
for (const group of titleGroups) {
  lines.push(`| ${group.template} | ${group.count} | ${group.max} | ${group.examples[0]?.text ?? ""} |`);
}
lines.push("");
lines.push("## Descriptions over 155 by template");
lines.push("");
lines.push("| Template | URLs | Longest | Example |");
lines.push("|---|---:|---:|---|");
for (const group of descriptionGroups) {
  lines.push(`| ${group.template} | ${group.count} | ${group.max} | ${group.examples[0]?.text?.slice(0, 120) ?? ""}… |`);
}
lines.push("");
lines.push("English pages were shortened in this change; the remaining overages are localized copy listed for native review in `docs/i18n-todos.md`.");
writeFileSync(join(OUT, "snippets.md"), `${lines.join("\n")}\n`);

console.log(`checked=${audit.summary.checked} titles>60=${audit.summary.titlesOver60} descriptions>155=${audit.summary.descriptionsOver155} doubleBrand=${doubleBrand.length}`);
console.log(`wrote ${join(OUT, "snippets.json")}`);
console.log(`wrote ${join(OUT, "snippets.md")}`);
