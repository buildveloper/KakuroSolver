/**
 * Measures the technique-depth score distribution for generated puzzles so the
 * difficulty band cut points in src/lib/kakuro/generate.ts are based on real
 * data rather than guesswork.
 *
 *   node --experimental-strip-types --import ./scripts/i18n/ts-resolve.mjs \
 *     scripts/calibrate-difficulty.ts [--sizes 7,9,11] [--seeds 12]
 *
 * Read-only: it generates puzzles in memory and prints percentiles.
 */
import { generatePuzzleDetailed } from "../src/lib/kakuro/generate";
import { checkPuzzle } from "../src/lib/kakuro/solver";

const arg = (name: string, fallback: string) => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
};

const sizes = arg("sizes", "7,9,11").split(",").map(Number);
const seeds = Number(arg("seeds", "12"));

const scores: Record<number, number[]> = {};
const rejections = { notUnique: 0, needsGuess: 0, unverified: 0 };
let attempts = 0;
let produced = 0;

const started = Date.now();

for (const size of sizes) {
  scores[size] = [];
  for (let index = 0; index < seeds; index++) {
    const generated = generatePuzzleDetailed({
      width: size,
      height: size,
      difficulty: "medium",
      seed: `calibration-${size}-${index}`,
      attempts: 6,
    });
    attempts++;
    if (!generated) continue;
    produced++;
    rejections.notUnique += generated.rejected.notUnique;
    rejections.needsGuess += generated.rejected.needsGuess;
    rejections.unverified += generated.rejected.unverified;

    const check = checkPuzzle(generated.puzzle, { budgetMs: 5000 });
    if (check.complete) scores[size].push(generated.score);
  }
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return Number(sorted[index].toFixed(3));
}

console.log(`generation requested ${attempts} time(s), ${produced} produced a puzzle`);
console.log(`rejections: ${JSON.stringify(rejections)}`);
console.log(`elapsed: ${((Date.now() - started) / 1000).toFixed(1)}s\n`);

console.log("size  n   min   p25   p50   p75   p90   max");
for (const size of sizes) {
  const values = scores[size] ?? [];
  if (values.length === 0) {
    console.log(`${String(size).padEnd(4)} 0   (none produced)`);
    continue;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  console.log(
    [
      String(size).padEnd(4),
      String(values.length).padEnd(3),
      min.toFixed(3),
      percentile(values, 25).toFixed(3),
      percentile(values, 50).toFixed(3),
      percentile(values, 75).toFixed(3),
      percentile(values, 90).toFixed(3),
      max.toFixed(3),
    ].join("  "),
  );
}

const all = Object.values(scores).flat();
if (all.length > 0) {
  console.log("\nall sizes pooled:");
  for (const p of [10, 25, 50, 75, 90]) {
    console.log(`  p${String(p).padStart(2)} = ${percentile(all, p).toFixed(3)}`);
  }
  console.log("\ncurrent bandOf cut points: easy <= 1.2 < medium <= 2.2 < hard <= 3.2 < expert");
  const counts = { easy: 0, medium: 0, hard: 0, expert: 0 };
  for (const score of all) {
    if (score > 3.2) counts.expert++;
    else if (score > 2.2) counts.hard++;
    else if (score > 1.2) counts.medium++;
    else counts.easy++;
  }
  console.log(`distribution with those cut points: ${JSON.stringify(counts)}`);
}
