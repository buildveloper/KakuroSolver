/**
 * Merges hand-written article translations into a locale file, validating
 * structure first. Hand translation is the fallback when no API credit is
 * available; the validation is the same bar the automated pipeline enforces.
 *
 *   npm run i18n:merge -- --locale pt --from ./pt-manual.json
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const outDir = join(root, "content", "articles", "i18n");

const arg = (name: string) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? null : process.argv[index + 1];
};
const locale = arg("--locale");
const from = arg("--from");
if (!locale || !from) throw new Error("Usage: --locale <code> --from <file>");

type Article = {
  slug: string;
  title: string;
  description: string;
  titleTag: string;
  metaDescription: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
};

const english = JSON.parse(readFileSync(join(here, "articles-en.json"), "utf8")) as Article[];
const bySlug = new Map(english.map((a) => [a.slug, a]));
const incoming = JSON.parse(readFileSync(from, "utf8")) as Record<string, Article>;

const problems: string[] = [];
const blocks = (body: string) => body.split(/\n\n+/).filter((b) => b.trim()).length;

for (const [slug, translated] of Object.entries(incoming)) {
  const source = bySlug.get(slug);
  if (!source) {
    problems.push(`${slug}: unknown article`);
    continue;
  }
  if (translated.slug !== slug) problems.push(`${slug}: slug field mismatch`);

  for (const field of ["title", "description", "titleTag", "metaDescription", "body"] as const) {
    if (!translated[field]?.trim()) problems.push(`${slug}: ${field} is empty`);
  }

  // The runtime treats any entry as a complete translation, so a structural
  // mismatch would render as a broken article rather than an English fallback.
  const wantBlocks = blocks(source.body);
  const gotBlocks = blocks(translated.body);
  if (wantBlocks !== gotBlocks) {
    problems.push(`${slug}: ${gotBlocks} body blocks vs ${wantBlocks} in English`);
  }

  if (translated.faq.length !== source.faq.length) {
    problems.push(`${slug}: ${translated.faq.length} FAQ items vs ${source.faq.length}`);
  }
  if (translated.internalLinks.length !== source.internalLinks.length) {
    problems.push(`${slug}: link count ${translated.internalLinks.length} vs ${source.internalLinks.length}`);
  }

  // Headings and callouts are structural markdown, not prose.
  const headings = (body: string) => (body.match(/^#{2,4} /gm) ?? []).length;
  if (headings(translated.body) !== headings(source.body)) {
    problems.push(`${slug}: ${headings(translated.body)} headings vs ${headings(source.body)}`);
  }
  for (const token of [":::tip", ":::mistake"]) {
    const want = (source.body.match(new RegExp(token, "g")) ?? []).length;
    const got = (translated.body.match(new RegExp(token, "g")) ?? []).length;
    if (want !== got) problems.push(`${slug}: ${got} ${token} vs ${want}`);
  }

  if (translated.title === source.title) problems.push(`${slug}: title left in English`);
}

if (problems.length) {
  console.error(`Rejected — ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

const outPath = join(outDir, `${locale}.json`);
const existing: Record<string, Article> = existsSync(outPath)
  ? (JSON.parse(readFileSync(outPath, "utf8")) as Record<string, Article>)
  : {};

for (const [slug, article] of Object.entries(incoming)) existing[slug] = article;
writeFileSync(outPath, `${JSON.stringify(existing, null, 2)}\n`);

console.log(`${locale}: merged ${Object.keys(incoming).length}; now ${Object.keys(existing).length}/${english.length}`);
