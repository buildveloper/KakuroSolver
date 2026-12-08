/**
 * Generates skills/kakuro-solver/references/combinations.md from the same
 * table the site uses, so the published skill can never disagree with the
 * running site about what a run can contain.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { combinationsForLength, maskToDigits } from "../src/lib/kakuro/combinations.ts";

const out = join(process.cwd(), "skills", "kakuro-solver", "references", "combinations.md");
mkdirSync(dirname(out), { recursive: true });

const lines: string[] = [
  "# Kakuro combinations, 2 to 9 cells",
  "",
  "Generated from the site's own combination table. Each row is one run length",
  "and one clue total, with every valid set of distinct digits 1-9 that fits.",
  "A count of 1 means the set is forced.",
  "",
];

for (let length = 2; length <= 9; length++) {
  const infos = combinationsForLength(length);
  lines.push(`## ${length} cells`, "");
  lines.push("| Total | Sets | Count | Always | Never |");
  lines.push("|---:|---|---:|---|---|");

  for (const info of infos) {
    const sets = info.masks
      .map((mask) => maskToDigits(mask).join(""))
      .sort();

    let common = info.masks[0];
    for (const mask of info.masks.slice(1)) common &= mask;
    const always = maskToDigits(common);

    let union = 0;
    for (const mask of info.masks) union |= mask;
    const never: number[] = [];
    for (let digit = 1; digit <= 9; digit++) {
      if (!(union & (1 << (digit - 1)))) never.push(digit);
    }

    lines.push(
      `| ${info.sum} | ${sets.join(" · ")} | ${info.count} | ${always.join(",") || "—"} | ${
        never.join(",") || "—"
      } |`,
    );
  }

  lines.push("");
}

lines.push(
  "## Mirror rule",
  "",
  "A total `t` at length `n` mirrors to `10n - t`, with every digit replaced by",
  "`10 - digit`. The table above is therefore symmetric; the second half of each",
  "section can be derived from the first rather than memorised.",
  "",
);

writeFileSync(out, lines.join("\n"), "utf8");
console.log(`wrote ${out}`);
