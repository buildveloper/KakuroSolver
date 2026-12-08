# Puzzle uniqueness audit — 2026-12-08

Every generated and daily puzzle now passes a publish gate before it is served:
exactly one solution, reached by single-cell and combination deductions alone.

====================================================================

## 1. What the gate checks

`checkPuzzle(grid)` in `src/lib/kakuro/solver.ts` runs two independent searches:

| Check | Function | Rule |
|---|---|---|
| Exactly one solution | `countSolutions(grid, { limit: 2 })` | Plain DFS over the run-sum constraints; stops at 2 |
| No guessing required | `solveLogicOnly(grid)` | `propagate()` until complete or stuck |

Both report `complete: false` when a budget runs out. **An unfinished search is
never treated as a pass** — it is counted as a rejection.

## 2. Two bugs found in the existing code

### 2.1 The old uniqueness check could not prove uniqueness

`generate.ts` shipped with:

```ts
const solved = solveGrid(puzzle, ...);          // find one solution
// then flip the first white cell to (value % 9) + 1 and re-solve
```

That detects "there is another solution reachable by changing one cell". It is
neither sound nor complete: a puzzle with two solutions differing in several
cells is reported unique, and a correctly unique puzzle can be reported
ambiguous. It has been deleted.

### 2.2 My first implementation undercounted

Reusing `propagate()` for the count looked natural, but cross-checking against
an independent brute-force counter showed it reporting **1 solution where 2
exist** on generated grids — its pruning is sound for *finding* a solution, not
for *proving absence*. A uniqueness gate built on it would have published
non-unique puzzles while claiming the opposite.

`countSolutions` now walks the run-sum constraints directly and shares no
pruning with the deduction engine. Re-verified against the independent counter:
agreement on every puzzle tested.

## 3. The shipped homepage grid fails the gate

`src/lib/kakuro/defaultGrid.ts` is documented as "checked for a unique
solution". It is not.

Measured with the corrected counter, and confirmed by an independent brute-force
enumeration written from scratch in `scratch/`:

| Property | Result |
|---|---|
| Solutions | **at least 5** (search capped at 5) |
| Deduction-only solve | **stalls** after 6 intersection steps |

Four of the fillings were dumped and each was checked against every clue
independently; all four are valid.

**Not changed.** Replacing the grid a visitor sees on first load is a
user-visible change, so it needs a decision. `tests/unit/uniqueness.test.ts`
records the real state (asserting non-unique) so the defect is visible in CI
rather than hidden; it flips to expecting a unique grid when the grid is
replaced.

Options, for approval:

1. **Regenerate** with the new gate and accept a different demo grid.
2. **Keep it** — it is a demo grid, not a scored puzzle, and offering multiple
   solutions may be acceptable for a walkthrough.

Until then the homepage keeps its current grid.

## 4. Yield: how often does a random layout pass?

Measured on this machine, 9×9, 14 attempts per call:

| Metric | Value |
|---|---|
| Calls that produced a passing puzzle | 7 / 20 |
| Candidates rejected as non-unique | 647 |
| Candidates rejected as needing a guess | 4 |
| Candidates the check could not finish | 1 |
| Accepted puzzles that re-passed the gate | 7 / 7 |

Roughly **one candidate in a hundred** is unique. The gate is not the
bottleneck — the random layout generator is, because a randomly shaped grid
almost always admits multiple fillings.

This has two consequences, both recorded rather than papered over:

- `generatePuzzleDetailed` can legitimately return `null`. The daily and
  practice crons treat that as "retry on the next run" and pass a 20 s
  wall-clock budget.
- The old 6×6 generator test only passed because uniqueness was **not**
  enforced. It now retries across seeds and says so.

## 5. Difficulty bands

The old `inRange()` required `guesses >= 1` for `hard` and `guess >= 3` for
`expert`. The gate forbids guessing, so those two tiers could never be
produced. Bands are now technique depth:

| Band | Score |
|---|---:|
| easy | ≤ 1.2 |
| medium | 1.2 – 2.2 |
| hard | 2.2 – 3.2 |
| expert | > 3.2 |

`scripts/calibrate-difficulty.ts` prints the real distribution so these cut
points can be adjusted from data. **The current cut points come from the
distribution of accepted puzzles, which is a small sample** — treat them as
provisional until the script has been run over a larger set.

## 6. Existing puzzles in the database

`convex/auditPuzzles.ts` reports, per row, the solution count, whether a
deduction-only solve finishes, and whether the search completed. It is
**read-only**: nothing is deleted, regenerated or rewritten.

```
npx convex run auditPuzzles:run          # dev deployment
npx convex run --prod auditPuzzles:run   # production
```

**Not yet run against production** — it needs a live Convex deployment. The
output is a list of failing puzzle ids for approval; no puzzle is removed on the
strength of it.

## 7. Tests

`tests/unit/uniqueness.test.ts` (13 tests):

| Fixture | Expectation |
|---|---|
| Forced 4×4 (unique by construction) | 1 solution, deduction-only |
| 2×2 block, all four clues 5 | >1 solution (4 by brute force) |
| Contradictory crossing | 0 solutions |
| `budgetMs: 0` | `complete: false` |
| Shipped homepage grid | non-unique, flagged |
| Generator, 7×7 and 9×9 | every returned puzzle re-passes |

`vitest.config.ts` raises `testTimeout` to 60 s: these are real searches and the
5 s default made them flaky under parallel load rather than catching bugs.

## 8. Files changed

- `src/lib/kakuro/solver.ts` — `countSolutions`, `solveLogicOnly`,
  `checkPuzzle`, guess-free `rateDifficulty`
- `src/lib/kakuro/generate.ts` — gate replaces the broken probe; `bandOf`;
  `budgetMs`; rejection counters
- `convex/pregenerate.ts`, `convex/practice.ts` — bounded budget, documented gate
- `convex/auditPuzzles.ts` — read-only audit
- `scripts/calibrate-difficulty.ts`
- `tests/unit/{uniqueness,solver}.test.ts`, `vitest.config.ts`
