import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

/** Slug renames to satisfy the "max 3 topical words" on-page rule. */
const RENAMES = {
  "kakuro-two-cell-combinations": "two-cell-combinations",
  "kakuro-three-cell-combinations": "three-cell-combinations",
  "kakuro-four-cell-combinations": "four-cell-combinations",
  "kakuro-five-cell-combinations": "five-cell-combinations",
  "kakuro-unique-combination-technique": "unique-combination-technique",
  "how-to-solve-large-kakuro-grids": "large-kakuro-grids",
  "kakuro-time-saving-tips": "kakuro-speed-tips",
  "kakuro-mistakes-beginners-make": "kakuro-beginner-mistakes",
  "daily-kakuro-practice-guide": "kakuro-practice-guide",
  "best-kakuro-solvers-compared": "best-kakuro-solvers",
};

// Longest first so a rename never partially matches a longer key.
const keys = Object.keys(RENAMES).sort((a, b) => b.length - a.length);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry === "node_modules" || entry === ".next" || entry === ".git") continue;
      out.push(...walk(path));
    } else if ([".ts", ".tsx", ".md", ".json"].includes(extname(path))) {
      out.push(path);
    }
  }
  return out;
}

const roots = ["content", "src", "tests"];
let touched = 0;

for (const root of roots) {
  for (const file of walk(root)) {
    let text = readFileSync(file, "utf8");
    const before = text;
    for (const key of keys) {
      text = text.split(key).join(RENAMES[key]);
    }
    if (text !== before) {
      writeFileSync(file, text, "utf8");
      touched++;
      console.log(`updated ${file}`);
    }
  }
}

console.log(`\n${touched} files updated, ${keys.length} slugs renamed.`);
