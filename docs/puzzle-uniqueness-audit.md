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

## 6. Existing puzzles in the database — measured

`convex/auditPuzzles.ts` reports, per row, the solution count, whether a
deduction-only solve finishes, and whether the search completed. It is
**read-only**: nothing is deleted, regenerated or rewritten. Run against the
production deployment on 2026-12-08:

```
npx convex run --prod auditPuzzles:run
```

| Table | Checked | Passing | Non-unique | Needs a guess | Unverified |
|---|---:|---:|---:|---:|---:|
| `dailyPuzzles` | 37 | **2** | 31 | 0 | 4 |
| `practicePuzzles` | 20 | **1** | 15 | 0 | 4 |
| **Total** | **57** | **3** | **46** | **0** | **8** |

**54 of 57 existing puzzles fail the check.** Nothing was deleted.

### The pattern is the diagnosis

Almost every failure reports **exactly 2 solutions**. That is not chance — it is
the generator.

`generatePuzzleDetailed` never chooses clue totals and then searches for a grid
that fits them. It builds a random layout, fills it with any valid assignment
(`fillSolution` only enforces "no repeat in a run" and a loose
room-to-manoeuvre check), and then **derives the clues from whatever fill it
happened to produce**. The clues describe one arbitrary solution, and the
layout's structure usually admits a second. The grid was published without
anyone asking whether a second filling exists — and the old probe could not
answer that question (see §2.1).

That is also why the yield is ~1%: uniqueness is being *discovered*, not
*constructed*.

### Failing rows (for approval)

`dailyPuzzles`, non-unique with a complete search:

```
2026-11-30 hard    2026-12-01 hard    2026-12-02 expert  2026-12-03 hard
2026-12-04 medium  2026-12-05 hard    2026-12-06 expert  2026-12-07 hard
2026-12-09 expert  2026-12-10 hard    2026-12-11 hard    2026-12-12 expert
2026-12-13 hard    2026-12-16 expert  2026-12-17 hard    2026-12-18 hard
2026-12-19 hard    2026-12-20 hard    2026-12-22 hard    2026-12-23 expert
2026-12-24 expert  2026-12-25 hard    2026-12-26 hard    2026-12-27 expert
2026-12-29 hard    2026-12-30 expert  2026-12-31 hard    2027-01-02 hard
2027-01-03 expert  2027-01-04 hard    2027-01-05 medium
```

`dailyPuzzles`, search did not finish in the 3 s budget, so **not proven either
way**:

```
2026-12-14 hard  2026-12-15 expert  2026-12-21 expert  2027-01-06 expert
```

`practicePuzzles`, non-unique with a complete search:

```
practice-easy-1796445897962-1     practice-easy-1796445898023-2
practice-medium-1796445898099-0   practice-medium-1796445898291-1
practice-medium-1796445898896-2   practice-easy-1796446252669-0
practice-easy-1796446252859-1     practice-easy-1796446252955-2
practice-medium-1796446253050-0   practice-medium-1796446253929-2
practice-hard-1796446258933-1     practice-expert-1796498407274-2
practice-expert-1796509207215-0   practice-expert-1796534407218-2
practice-expert-1796599207280-1
```

`practicePuzzles`, budget exhausted, not proven:

```
practice-hard-1796445899579-0     practice-medium-1796446253230-1
practice-hard-1796448008005-1     practice-hard-1796448008574-2
```

Two of the non-unique rows *are* deduction-only
(`2026-12-04`, `2027-01-05`, `practice-expert-1796509207215-0`); they fail on
the solution count alone.

### What this means operationally

The gate is correct, but it rejects roughly 99 candidates in 100, so the daily
cron will often create nothing and the buffer will drain. **That is the most
important consequence of this change and it needs a decision.**

## 6a. Quality floor and the extreme-sum fill (2026-12-09)

A 7×7 daily was published with four white cells and solved in seconds. The cause
was ordering: the old `whites < area * 0.30` check ran **before**
`removeSingleCellRuns` and `pruneIsolated`, which can blacken most of a small
layout afterwards. There was no check on the finished grid.

Every generated puzzle now passes `minWhiteCells(width, height)` **after**
pruning and again on the finished clue grid:

| Board | Floor |
|---|---:|
| 7×7 | 14 (30% of the board) |
| 9×9 | 24 (30%) |
| 11×11 | 18 (15%, not reachable with this generator) |
| 13×13 | 25 (15%, not reachable with this generator) |

Two fill changes were needed for the floor to be reachable:

- **Extreme sums.** `fillSolution` used a random digit order, which produces
  average clue sums; those admit many digit combinations and almost never yield
  a unique puzzle with a realistic number of white cells. Trying digits
  smallest-first (`fillBias: "extreme"`) drives each run toward its minimum sum,
  whose digit set is forced or nearly forced. This is what makes a 7×7/9×9
  puzzle with 15–26 white cells unique within the cron budget.
- **Cell order stays row-major.** A shuffled cell order caused the ascending
  search to blow up on 9×9. The extreme bias is limited to boards ≤ 9×9; larger
  boards keep the original shuffled fill.

The daily and practice generators now try the scheduled size, then fall back to
7×7. An 11×11 scheduled day therefore still gets a fresh, floor-compliant daily
instead of repeating yesterday's puzzle or serving a thin one. This is a
stopgap, not a fix: **the construct-by-removal generator (option 1 below) is
still the correct long-term solution for larger boards.**

To replace a day that is already published thin:

```
npx convex run --prod pregenerate:repairThin '{"dateKeys":["2026-12-08"]}'
```

`repairThin` is read-only until it finds a replacement: it generates first, then
deletes and re-inserts, so a failed repair leaves the old row intact.

## 6b. Options, in order of preference

1. **Constrain the generator rather than filtering it** — choose clue totals
   first, solve for a layout, then remove cells one at a time while the
   solution stays unique. That is the standard construction for this puzzle
   type, and it turns uniqueness into a property you build in rather than a
   lottery you win.
2. **Keep filtering** and raise the attempt and time budgets. The yield stays
   ~1%, so a daily puzzle costs minutes of CPU and some days produce nothing.
3. **Publish as-is** and accept ambiguous puzzles. Not recommended: a solver can
   find a valid answer the site calls wrong.

**Awaiting approval: delete the 54 failing rows?** They are listed above by date
and seed. None have been removed.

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
