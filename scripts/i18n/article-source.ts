/**
 * Prints one article's English source in full, so it can be translated by hand
 * when no API credit is available.
 *
 *   npm run i18n:article-source -- --slug kakuro-rules
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const arg = (name: string) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? null : process.argv[index + 1];
};
const slug = arg("--slug");
if (!slug) throw new Error("Pass --slug <article>");

const articles = JSON.parse(readFileSync(join(here, "articles-en.json"), "utf8")) as {
  slug: string;
  title: string;
  description: string;
  titleTag: string;
  metaDescription: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
}[];

const article = articles.find((item) => item.slug === slug);
if (!article) throw new Error(`Unknown slug "${slug}"`);

const blocks = article.body.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);

console.log(`TITLE: ${article.title}`);
console.log(`DESCRIPTION: ${article.description}`);
console.log(`TITLE TAG: ${article.titleTag}`);
console.log(`META: ${article.metaDescription}`);
console.log(`\n--- BODY (${blocks.length} blocks) ---`);
blocks.forEach((block, index) => console.log(`\n[${index}]\n${block}`));
console.log(`\n--- FAQ ---`);
article.faq.forEach((item, index) => {
  console.log(`\n[Q${index}] ${item.question}`);
  console.log(`[A${index}] ${item.answer}`);
});
console.log(`\n--- LINKS ---`);
article.internalLinks.forEach((link, index) => console.log(`[L${index}] ${link}`));
