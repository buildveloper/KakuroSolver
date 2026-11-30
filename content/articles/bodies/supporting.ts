/**
 * Supporting article bodies. Each is written per topic rather than templated,
 * because a template shared across 25 pages reads as thin content.
 */
export const supportingBodies: Record<string, string> = {
  "two-cell-combinations": `Two-cell runs are where every Kakuro solver starts, and for good reason: there are only fifteen valid totals, and four of them are forced.

## The complete two-cell table

| Total | Combinations | Count | Forced? |
|-------|--------------|-------|---------|
| 3 | 1,2 | 1 | Yes |
| 4 | 1,3 | 1 | Yes |
| 5 | 1,4 · 2,3 | 2 | No |
| 6 | 1,5 · 2,4 | 2 | No |
| 7 | 1,6 · 2,5 · 3,4 | 3 | No |
| 8 | 1,7 · 2,6 · 3,5 | 3 | No |
| 9 | 1,8 · 2,7 · 3,6 · 4,5 | 4 | No |
| 10 | 1,9 · 2,8 · 3,7 · 4,6 | 4 | No |
| 11 | 2,9 · 3,8 · 4,7 · 5,6 | 4 | No |
| 12 | 3,9 · 4,8 · 5,7 | 3 | No |
| 13 | 4,9 · 5,8 · 6,7 | 3 | No |
| 14 | 5,9 · 6,8 | 2 | No |
| 15 | 6,9 · 7,8 | 2 | No |
| 16 | 7,9 | 1 | Yes |
| 17 | 8,9 | 1 | Yes |

Note the symmetry. Totals of 8 and 12 both have three combinations; 9, 10 and 11 all have four. The distribution peaks in the middle and falls away at both ends.

## What the forced entries give you

A two-cell 3 is (1,2). A two-cell 17 is (8,9). A two-cell 4 is (1,3) and a two-cell 16 is (7,9).

All four resolve without any reference to the rest of the grid. When you see one, place both digits immediately and move on. These are free cells, and on easy puzzles they are often the entire solve path.

## Using exclusions

Even when a run is not forced, the table tells you what is *impossible*. A two-cell 3 excludes 3 through 9 from both its cells. A two-cell 4 excludes 2 and everything from 5 upward.

That matters at crossings. Suppose a cell belongs to a two-cell across run of 4 — its candidates are {1,3}. If its down run is a three-cell 7, whose combination is (1,2,4), the intersection is {1}. The cell is solved without either run being uniquely determined on its own.

That is the real use of the two-cell table: not placing digits, but shrinking candidate sets so the crossing run can place them.

## The pairs worth memorising

Learn the forced four first (3, 4, 16, 17). Then learn 5 and 15, which have only two combinations each and whose digit sets are easy to recall: 5 is (1,4) or (2,3); 15 is (6,9) or (7,8).

That is eight of the fifteen totals covered with minimal effort, and those eight appear in a disproportionate number of real puzzle clues because puzzle setters favour constrained runs.

## Where two-cell runs appear

Short runs cluster near the edge of the grid and wherever the setter wants to guarantee a foothold. A grid with no two-cell runs is harder than one with several, and that is one reason difficulty correlates with grid density rather than size alone.

The [full combination reference](/kakuro-combinations) covers every length, and the [interactive tool](/kakuro-combinations) lets you check any total instantly while solving.`,

  "three-cell-combinations": `Three-cell runs are the workhorse of Kakuro. They are long enough to admit interesting totals and short enough that the combination count stays manageable.

## The complete three-cell table

| Total | Combinations | Count |
|-------|--------------|-------|
| 6 | 1,2,3 | 1 |
| 7 | 1,2,4 | 1 |
| 8 | 1,2,5 · 1,3,4 | 2 |
| 9 | 1,2,6 · 1,3,5 · 2,3,4 | 3 |
| 10 | 1,2,7 · 1,3,6 · 1,4,5 · 2,3,5 | 4 |
| 11 | 1,2,8 · 1,3,7 · 1,4,6 · 2,3,6 · 2,4,5 | 5 |
| 12 | 1,2,9 · 1,3,8 · 1,4,7 · 1,5,6 · 2,3,7 · 2,4,6 · 3,4,5 | 7 |
| 13 | 1,3,9 · 1,4,8 · 1,5,7 · 2,3,8 · 2,4,7 · 2,5,6 · 3,4,6 | 7 |
| 14 | 1,4,9 · 1,5,8 · 2,3,9 · 2,4,8 · 2,5,7 · 3,4,7 · 3,5,6 | 7 |
| 15 | 1,5,9 · 1,6,8 · 2,4,9 · 2,5,8 · 2,6,7 · 3,4,8 · 3,5,7 · 4,5,6 | 8 |
| 16 | 1,6,9 · 1,7,8 · 2,5,9 · 2,6,8 · 3,4,9 · 3,5,8 · 3,6,7 · 4,5,7 | 8 |
| 17 | 1,7,9 · 2,6,9 · 2,7,8 · 3,5,9 · 3,6,8 · 4,5,8 · 4,6,7 | 7 |
| 18 | 2,7,9 · 3,6,9 · 3,7,8 · 4,5,9 · 4,6,8 · 5,6,7 | 6 |
| 19 | 3,7,9 · 4,6,9 · 4,7,8 · 5,6,8 | 4 |
| 20 | 3,8,9 · 4,7,9 · 5,6,9 · 5,7,8 | 4 |
| 21 | 4,8,9 · 5,7,9 · 6,7,8 | 3 |
| 22 | 5,8,9 · 6,7,9 | 2 |
| 23 | 6,8,9 | 1 |
| 24 | 7,8,9 | 1 |

## The two forced totals

Only 6 and 24 are unique for three cells. A three-cell 6 is always 1-2-3; a three-cell 24 is always 7-8-9.

But two more totals are *nearly* forced and matter just as much:

- **Three-cell 7** is only (1,2,4) — unique, though it is one step from the minimum.
- **Three-cell 23** is only (6,8,9) — unique, one step from the maximum.

These four totals — 6, 7, 23, 24 — account for a large share of forced deductions on medium grids.

## The always-included digit

A three-cell 8 has combinations (1,2,5) and (1,3,4). The digit 1 appears in both. That means a 1 must occupy one of the three cells, and no cell in the run can be 7, 8 or 9.

This is more useful than it sounds. It reduces every cell's candidate set by three digits at once, which at a crossing often collapses things entirely.

A three-cell 9 has combinations (1,2,6), (1,3,5) and (2,3,4). Digits 1, 2 and 3 appear in at least one combination but none universally — however, no digit above 6 appears at all, which is a strong exclusion.

## Using three-cell exclusions at crossings

The highest-value habit with three-cell runs: for any total, identify the largest digit that can possibly appear. A three-cell 10 cannot contain an 8 or 9. A three-cell 9 cannot contain a 7, 8 or 9.

At a crossing with another run, that exclusion is often the deciding factor. If a cell belongs to a three-cell 9 and a two-cell 16 (which is 7-9), the intersection is empty — meaning the grid is contradictory and you should check for a transcription error before continuing.

## A practical example

Consider a cell at the crossing of a three-cell across run totalling 8 and a three-cell down run totalling 7.

The across possibilities are {1,2,5} or {1,3,4}, so candidate digits are 1, 2, 3, 4 and 5.
The down run is uniquely (1,2,4), so candidates are 1, 2 and 4.

The intersection is {1,2,4}. The cell cannot be 3 or 5. That is a two-digit reduction from one look at two clues, and it took five seconds.

Now suppose a neighbouring cell in the across run is already 2. The across combinations must contain 2, which rules out (1,3,4). The across run is now uniquely 1-2-5, and three cells resolve at once.

That cascade is typical of three-cell runs, and it is why so many published puzzles are built around them. The [full reference](/kakuro-combinations) covers every length, and the [interactive tool](/kakuro-combinations) lets you check any total instantly while solving.`,

  "four-cell-combinations": `Four-cell runs sit in the middle of the difficulty curve. Their combination counts are higher than three-cell runs, so fewer totals are forced, but their exclusions remain strong enough to be useful at crossings.

## The four-cell table

Four-cell totals run from 10 to 30.

| Total | Count | Total | Count |
|-------|-------|-------|-------|
| 10 | 1 | 20 | 12 |
| 11 | 1 | 21 | 12 |
| 12 | 2 | 22 | 10 |
| 13 | 3 | 23 | 8 |
| 14 | 4 | 24 | 6 |
| 15 | 6 | 25 | 4 |
| 16 | 7 | 26 | 4 |
| 17 | 9 | 27 | 3 |
| 18 | 10 | 28 | 2 |
| 19 | 11 | 29 | 1 |
|  |  | 30 | 1 |

## The forced totals

Four-cell 10 is (1,2,3,4) and four-cell 30 is (6,7,8,9). Those are the only two unique totals at this length.

Four-cell 11 has exactly one combination too: (1,2,3,5). And four-cell 29 is (5,7,8,9). Those two are the useful near-extremes — the ones worth knowing by heart.

## Why the middle of the table is not useless

A four-cell 20 has twelve combinations. That sounds hopeless, and as a standalone clue it nearly is. But two observations rescue it:

**Exclusion range.** A four-cell 20 cannot contain 1, 2 or 3 in combination with certain others, but more usefully, its minimum possible digit is 1 and its maximum is 9 — so no exclusion happens at the extremes. The real information is structural, not digit-level.

**Crossing yields.** A mid-range four-cell run intersects productively with a short run. If it crosses a two-cell 3 (which is 1-2), the intersection immediately removes 1 and 2 from consideration for that cell's other options, and often isolates a digit.

The practical rule: **long runs give exclusions, short runs give digits.** Use the long run to eliminate, the short run to place.

## Recognising the useful four-cell totals

Learn these five:

- **10** → 1,2,3,4 (forced)
- **11** → 1,2,3,5 (forced)
- **29** → 5,7,8,9 (forced)
- **30** → 6,7,8,9 (forced)
- **12** → (1,2,3,6) or (1,2,4,5) — two combinations, and digit 1 is in both

That last one is the pattern to watch for: a low combination count combined with a universal digit. A four-cell 12 must contain a 1, so no cell in the run can be 7, 8 or 9.

## Where four-cell runs help most

Four-cell runs are long enough to span a region and short enough that their exclusion sets are still meaningful. On an 9×9 grid, the four-cell runs often form the skeleton of the solve path: you use them to eliminate across broad areas, then resolve with the two-cell and three-cell runs that cross them.

That makes the four-cell table less about memorising combinations and more about quickly answering "which digits can appear here at all?" The [interactive combination tool](/kakuro-combinations) answers that in one click, which is faster than reasoning it out while solving.`,

  "five-cell-combinations": `Five-cell runs are where memorising combinations stops paying off and exclusions start doing all the work.

## The numbers

Five-cell totals run from 15 to 35 — a span of 21 valid totals, the same width as four cells but shifted upward. The combination counts peak in the middle:

| Total | Count | Total | Count |
|-------|-------|-------|-------|
| 15 | 1 | 25 | 12 |
| 16 | 1 | 26 | 13 |
| 17 | 2 | 27 | 12 |
| 18 | 3 | 28 | 10 |
| 19 | 5 | 29 | 8 |
| 20 | 7 | 30 | 6 |
| 21 | 9 | 31 | 4 |
| 22 | 10 | 32 | 3 |
| 23 | 11 | 33 | 2 |
| 24 | 12 | 34 | 1 |
|  |  | 35 | 1 |

## The forced entries

Five-cell 15 is (1,2,3,4,5) and 35 is (5,6,7,8,9). One step in, 16 is (1,2,3,4,6) and 34 is (4,6,7,8,9) — both unique.

Beyond that, the counts rise quickly. By total 20 there are seven combinations; by 26 there are thirteen.

## Why long runs are easier than they look

Counter-intuitively, five-cell runs are often the easiest place to find exclusions on a busy grid. Here is why.

A five-cell 20 must use five distinct digits summing to 20. The average digit is 4. The largest digit that can appear is 9 only if the other four sum to 11 — possible but restrictive. In practice, high-digit exclusions are common.

More importantly, the longer the run, the more cells it touches at crossings. A five-cell run crosses five different perpendicular runs. Even weak information at each crossing compounds.

## The technique that works

Do not try to enumerate combinations. Instead:

1. **Compute the total of already-placed digits** in the run.
2. **Subtract** from the clue total to get what the empty cells must sum to.
3. **Check that remainder against the number of empty cells** — it must be between their minimum and maximum possible sums.
4. **Eliminate digits** that cannot participate given the remainder.

Step 3 catches errors fast. If a five-cell 22 has four cells placed summing to 20, the last cell must be 2 — which is either a placement or a contradiction if a 2 already exists in the run. That check takes seconds and prevents the most common error on long runs.

## Practical guidance

On a well-designed grid, five-cell runs are the last thing you solve, not the first. Their role is to hold the structure together while you resolve the short runs that cross them.

If a puzzle stalls with nothing but long runs remaining, that is a signal the puzzle is genuinely hard rather than that you missed a simple deduction. The [techniques guide](/kakuro-techniques) explains what to do at that point — usually a contradiction chain rather than more scanning.

For quick reference while solving, the [interactive combination tool](/kakuro-combinations) handles five-cell totals directly, including the exclusion sets for each one.`,

  "unique-sums-in-kakuro": `A unique sum is a clue total with exactly one valid digit set. They are the most valuable objects in Kakuro because they convert a single printed number into complete information.

## How many unique sums exist?

Across runs of two to nine cells, there are 39 (length, total) pairs with exactly one combination. They are distributed unevenly: the extremes of every length are always unique, and a handful of near-extremes are too.

## The complete list worth knowing

**Two cells:** 3 (1,2) · 4 (1,3) · 16 (7,9) · 17 (8,9)

**Three cells:** 6 (1,2,3) · 7 (1,2,4) · 23 (6,8,9) · 24 (7,8,9)

**Four cells:** 10 (1,2,3,4) · 11 (1,2,3,5) · 29 (5,7,8,9) · 30 (6,7,8,9)

**Five cells:** 15 (1,2,3,4,5) · 16 (1,2,3,4,6) · 34 (4,6,7,8,9) · 35 (5,6,7,8,9)

**Six cells:** 21 (1…6) · 22 (1,2,3,4,5,7) · 38 · 39

**Seven cells:** 28 (1…7) · 29 · 41 · 42

**Eight cells:** 36 (1…8) · 37 · 43 · 44

**Nine cells:** 45 (1…9) only — 36 and 44 are the only eight-cell extremes, and nine cells has a single total.

## The symmetry shortcut

Every unique sum has a complement. If total *t* at length *n* is unique, then *10n − t* is also unique, with each digit replaced by ten minus itself.

So once you know two-cell 3 is (1,2), you know two-cell 17 is (8,9) without checking. Once you know three-cell 7 is (1,2,4), you know three-cell 23 is (6,8,9) — because 10−1=9, 10−2=8, 10−4=6.

That halves the memorisation. Learn the low half of each row and derive the high half.

## Almost-unique sums matter too

A total with two combinations is nearly as valuable as one with a single combination, because both combinations often share a digit.

Three-cell 8 is (1,2,5) or (1,3,4) — digit 1 is universal. Two-cell 5 is (1,4) or (2,3) — no universal digit, but the exclusion of 5 through 9 is total.

The general principle: **the information value of a clue is inversely proportional to its combination count.** A unique sum gives everything; a two-combination sum gives a universal digit or a strong exclusion; a twelve-combination sum gives structure but no digits.

## How to use them in sequence

The efficient scan order on any new grid:

1. Sweep every clue for unique totals. Place all forced digits.
2. Sweep again. Placements change the effective combinations of neighbouring runs, sometimes creating new uniques.
3. Move to near-unique totals and extract universal digits and exclusions.
4. Only then start candidate work.

Steps 1 and 2 alone resolve many easy puzzles completely. On harder grids they establish the footholds that make everything else possible.

## Finding them in a puzzle you are already deep into

Late in a solve, a run's effective combination count shrinks because digits are already placed. A five-cell 25 that started with eight combinations may have only one remaining once three digits are placed.

So the practical habit is: **re-evaluate runs after every placement**, not just at the start. A run that was unhelpful two minutes ago may now be unique.

The [interactive combination tool](/kakuro-combinations) shows live counts, which makes this re-evaluation fast. And the [solver](/kakuro-combinations) labels each step with the technique that produced it, so you can see exactly where a unique sum was exploited.`,

  "kakuro-hidden-single": `A hidden single is a digit that fits only one cell in its run, even though that cell has several candidates. It is the mirror image of a naked single, and it is the technique that most often breaks a mid-solve stall.

## The distinction that matters

**Naked single:** the cell has exactly one possible digit.
**Hidden single:** the cell has several possible digits, but one of them has nowhere else to go in the run.

Both produce a correct placement. They fail in different situations, which is why you need both in your scan.

## A worked example

Take a three-cell across run totalling 9. Its combinations are (1,2,6), (1,3,5) and (2,3,4). The digits in play are 1, 2, 3, 4, 5 and 6.

Now suppose the down runs at the three cells restrict them as follows:

- Cell A: {1, 2}
- Cell B: {1, 3, 5}
- Cell C: {1, 3, 5}

Look for a hidden single. Digit 6 appears in the run's combinations, but no cell can hold it — that means something is wrong, and in this constructed example the down constraints are inconsistent with the across total. That is itself a useful check: **if a required digit has no home, the grid or your transcription is wrong.**

Adjust cell B to {1, 3, 5, 6}. Now 6 has exactly one home: cell B. The 6 is a hidden single and goes there, even though cell B has four candidates.

## Why it works

Every digit in a run's valid combination set must appear exactly once in that run. If only one cell can legally hold a particular digit, that cell must hold it. The other candidates at that cell are eliminated as a consequence.

## How to scan for them efficiently

Do not check every cell. Check runs, and only nearly-complete ones.

1. Pick a run with one or two empty cells.
2. List the digits that still need placing (the run's combination set minus the digits already present).
3. For each remaining digit, count how many empty cells can hold it.
4. Count of 1 means a hidden single.

On a run with two empty cells and three digits outstanding, the arithmetic does most of the work: one of those three digits cannot be placed at all, which means either a misread clue or a candidate error somewhere else.

## The common trap

Beginners often confuse "the only digit that fits this cell" with "the only cell that fits this digit." The first is a naked single; the second is a hidden single. They require different scans and produce different placements.

The reason this matters practically: naked singles are found by looking at cells, hidden singles by looking at runs. If you are stuck staring at individual cells, switch to thinking run-by-run.

## When hidden singles dominate

Hidden singles are most productive on grids where:

- Several runs are nearly complete
- Candidate sets are broad but overlapping
- Short runs have been exhausted

That describes the middle of almost every medium puzzle. It is also the stage where solvers who only know naked singles start adding pencil marks everywhere and lose track.

The [techniques guide](/kakuro-techniques) places hidden singles in the full ladder, and the [solver](/kakuro-combinations) labels them explicitly so you can compare your own scan against a worked solve.`,

  "kakuro-naked-single": `The naked single is the simplest placement technique in Kakuro and, on easy grids, the only one you need for most of the solve.

## What it is

A white cell has two constraints: it must be consistent with its across run and with its down run. If exactly one digit satisfies both, that digit is placed.

The cell is "naked" in the sense that its content is fully determined by elimination — you are not reasoning about where a digit must go, only about what can possibly be here.

## How it arises

Naked singles appear when:

- One of the crossing runs has few combinations
- Both runs have had several digits placed already
- A short run crosses a long run with a tight exclusion range

They are most common near the edges of the white region, where boundary runs are shortened by the grid edge.

## A concrete case

Suppose a cell sits at the crossing of:

- A two-cell across run totalling 8: combinations (1,7), (2,6), (3,5) — candidate digits 1, 2, 3, 5, 6, 7
- A two-cell down run totalling 5: combinations (1,4), (2,3) — candidate digits 1, 2, 3, 4

The intersection is {1, 2, 3}. Not a naked single.

Now place a digit elsewhere: suppose the across run's other cell gets a 7. The across run must now be (1,7), so the candidate set for our cell becomes {1}. Intersect with {1,2,3} and the cell is 1 — a naked single created by a single placement elsewhere.

That is the characteristic pattern: naked singles appear as a *consequence* of earlier placements, not as an independent find.

## Tracking candidates without pencil marks

On paper, most solvers write small candidate digits in the corner of each cell. That works, but on large grids it becomes clutter.

A faster approach for small grids: hold only the constrained cells in mind and recompute when needed. Ask "what does this run still need, and what can this specific cell take?" rather than maintaining a full candidate grid.

On larger grids, pencil marks are worth the space. The trade-off is genuine — pick one and be consistent, because mixing the two approaches is where errors come from.

## The validation habit

Before placing a naked single, check that the digit does not already appear in either run. A candidate set that includes a duplicate means one of your earlier placements is wrong, or your candidate tracking is.

This check is fast and it catches cascade failures early. Most "the puzzle has no solution" experiences are a duplicate digit placed twenty minutes earlier.

## When naked singles run out

They stop appearing once every remaining cell has two or more candidates. At that point you need hidden singles or intersection logic — see the [techniques guide](/kakuro-techniques).

Naked singles alone solve many published easy puzzles completely. If a puzzle claims to be easy and naked singles stall, look for a transcription error in the clue totals first.`,

  "unique-combination-technique": `When a run's total admits exactly one digit set, every cell in that run is constrained at once. This is the most efficient deduction in Kakuro, and chaining them is the core skill of easy-to-medium solving.

## The mechanics

A unique combination is a (length, total) pair with exactly one valid digit set. For example, three cells totalling 7 must be 1, 2 and 4 — no other arrangement of three distinct digits sums to 7.

The consequence is immediate: all three cells now exclude 3, 5, 6, 7, 8 and 9. If any of those cells crosses another run, that run's candidates shrink correspondingly.

## Why it is more than "free cells"

The naive reading is that a unique combination gives you three digits to place. That is true only if the run's cells are otherwise unconstrained; usually you do not know which digit goes in which cell.

The real value is the exclusion. A unique combination removes six or seven digits from every cell in the run simultaneously. That is a large amount of information applied in one step, and it is what makes crossings collapse.

## Worked sequence

Consider a four-cell across run totalling 11. Unique: (1,2,3,5).

Now suppose cell two is also in a three-cell down run totalling 6, which is uniquely (1,2,3).

Cell two's across candidates: {1,2,3,5}. Down candidates: {1,2,3}. Intersection: {1,2,3}.

Cell four's down run is a two-cell 5: (1,4) or (2,3). Candidates {1,2,3,4}. Intersect with {1,2,3,5}: {1,2,3}.

Still not placed — but look at what happened. The digit 5 is now confined to cells one and three only. If either of those cells is constrained elsewhere to exclude 5, the other must be 5, and the run resolves.

This is the typical shape: a unique combination does not finish the run, it channels each digit into a subset of cells, which then resolves through crossings.

## Chaining

The key habit is to re-scan after every placement. A unique combination placed at one end of the grid often creates a new unique somewhere else, because the placed digits eliminate combinations from neighbouring runs.

A practical rule: **after any placement, re-check the two runs crossing the placed cell, then their neighbours.** A cascade usually resolves within two steps of the original placement.

## The unique combinations to know

The extremes are derivable: minimum and maximum for each length. The valuable near-extremes:

- Two cells: 4 (1,3) and 16 (7,9)
- Three cells: 7 (1,2,4) and 23 (6,8,9)
- Four cells: 11 (1,2,3,5) and 29 (5,7,8,9)
- Five cells: 16 (1,2,3,4,6) and 34 (4,6,7,8,9)

See the [full reference](/kakuro-combinations) for the complete list of 39 unique pairs.

## The mistake to avoid

Do not treat a two-combination total as if it were unique. A three-cell 8 is (1,2,5) or (1,3,4) — two combinations, and the digits 2, 3, 4, 5 are not each forced anywhere. Only digit 1 is universal.

Confusing "few combinations" with "one combination" leads to placements that violate a run, and a single bad placement can take twenty minutes to unwind.

## Where this technique sits in the ladder

Unique combinations are level one — always scan for them first, before any candidate work. They resolve the largest amount of information per unit of effort. The [techniques guide](/kakuro-techniques) explains the full ordering, and the [solver](/kakuro-combinations) tags each step so you can see unique-combination deductions in a real solve.`,

  "kakuro-intersection-technique": `Every white cell sits at the crossing of two runs. Intersecting their candidate sets is the single most productive operation in Kakuro, and it is the technique that most distinguishes comfortable solvers from struggling ones.

## The operation

For a cell in both an across run and a down run:

1. Determine the set of digits that could appear anywhere in the across run (its combination union).
2. Determine the same for the down run.
3. The cell's candidates are the intersection.

If the intersection has one digit, place it. If it has two, you have eliminated everything else — which is often worth as much.

## Why it is so effective

The two runs are independent constraints. Independent constraints intersect multiplicatively: two runs with six candidates each do not give twelve possibilities, they give the overlap, which is frequently two or three.

That is why short crossings are so powerful. A two-cell run (4 to 6 candidate digits) crossing a three-cell run (4 to 8 candidates) typically overlaps in three or four digits. Two short runs crossing can overlap in one.

## Worked example

A cell crosses:

**Across:** four cells totalling 30. Unique: (6,7,8,9). Candidates {6,7,8,9}.
**Down:** three cells totalling 7. Unique: (1,2,4). Candidates {1,2,4}.

Intersection: empty.

That is not a hard cell — that is a contradiction. The grid as entered cannot be solved. This is exactly the kind of error the [solver's validation pass](/kakuro-combinations) catches before searching, and it is why checking your clue entry matters more than checking your digits.

Now a valid version:

**Across:** four cells totalling 11. Unique: (1,2,3,5). Candidates {1,2,3,5}.
**Down:** two cells totalling 5. (1,4) or (2,3). Candidates {1,2,3,4}.

Intersection: {1,2,3}. The cell cannot be 4 or 5. Two digits eliminated in one step.

Add one more fact — say the down run's other cell is already 1. The down run must be (1,4), so its candidates become {1,4}. Intersect with {1,2,3,5}: the cell is 1. Placed.

## The scanning habit

The productive way to use intersection is not to compute it for every cell. It is to compute it for cells where at least one run is short or near-extreme.

Priority order:

1. Cells where one run is unique. Intersect immediately.
2. Cells where one run has two combinations. High yield.
3. Cells where both runs are long. Low yield, skip until later.

On a typical medium grid this finds most placements without any candidate notation at all.

## Combining with elimination

Intersection becomes more powerful after exclusions are applied. Once you know a four-cell 20 cannot contain certain digits alongside placed ones, the across candidate set shrinks, and the intersection with the down run shrinks with it.

The sequence that works: apply exclusions first, then intersect. Doing it in the other order wastes effort because you are intersecting with sets that are about to get smaller.

## When intersection fails

If the intersection is empty, there is no answer — either the grid is contradictory or your transcription is wrong. Check the clue totals involved before assuming a hard puzzle.

If the intersection is everything (no reduction), both runs are unconstrained and you should move elsewhere. That situation usually means the region needs information from a different part of the grid.

## The broader lesson

Kakuro is not really about digits. It is about constraint intersection. The clue totals are just a compact way of encoding constraint sets, and the solve is a sequence of intersections that narrow until everything is determined. Internalising that framing makes the technique ladder feel obvious rather than arbitrary — see the [techniques guide](/kakuro-techniques) for how the levels build on it.`,

  "kakuro-contradiction-chains": `Every Kakuro is solvable by pure deduction, but not always by the techniques you can hold in your head at once. Contradiction chains are the principled fallback: assume a candidate, propagate, and eliminate it if it breaks the rules.

## Why this is not guessing

Guessing means writing a digit and hoping. A contradiction chain means selecting a candidate specifically to test it, propagating its consequences with your normal techniques, and recording the branch so it can be undone cleanly.

The output of a contradiction chain is an *elimination*, not a placement. You learn that a digit cannot be somewhere, which is knowledge. If you ever find yourself with a digit written on the grid and no record of why, you are guessing.

## The disciplined method

1. **Pick the most constrained cell.** The one with fewest candidates, not the first one you notice.
2. **Write down the assumption** in a margin, a note, or a separate area. Include the cell and the digit.
3. **Propagate using normal techniques** — unique combinations, naked singles, hidden singles, intersections.
4. **Stop at the first contradiction.** A run summing wrong, a digit repeated, a required digit with no home.
5. **Eliminate the assumption** and undo everything it forced.
6. **If the cell has only two candidates, the other one is placed** — a contradiction on one branch proves the other.

Step 6 is where most of the value comes from. Two-candidate cells are cheap to test and conclusive when one branch fails.

## A minimal example

Consider a cell with candidates {3, 7}. Assume 3.

That placement reduces the across run's combinations. Suppose the run is three cells totalling 17, whose combinations include (3,5,9), (3,6,8) and (4,6,7). With 3 placed, only the first two survive.

Now the down run might require a 7 in this cell — say the down run is two cells totalling 16, which must be (7,9). Intersection of {3} and {7,9} is empty. Contradiction.

Therefore the cell is not 3. It is 7. One assumption, one propagation step, one elimination.

## When to use it

Only after levels one through five of the [technique ladder](/kakuro-techniques) stall. On well-formed easy and medium puzzles this should be rare to never.

Expert grids, and grids from books that favour long runs, do sometimes require it. That is legitimate. What is not legitimate is skipping the cheap techniques and going straight to trial.

## Keeping the branch clean

The failure mode is losing track. If you propagate ten placements and forget which were forced versus assumed, you cannot undo safely, and the next twenty minutes are compromised.

Three practical habits that work:

- **Write the assumption with a timestamp or step number** in the margin.
- **Mark assumed placements differently** from forced ones if you are writing on paper — a circle versus a plain digit.
- **Propagate only far enough to find a contradiction or a confirmation.** Stop early.

Digital tools make this trivial because undo exists, but the discipline still matters: if you do not know *why* a digit was placed, you do not know whether to keep it.

## The alternative: find the real technique

Before resorting to a chain, ask whether you actually have enough information for a hidden single you missed. A contradiction chain that duplicates a hidden single you overlooked takes longer and risks errors.

The productive order: scan for naked singles, then hidden singles, then intersections. If all three produce nothing across the whole grid, a chain is justified.

## Where chains help most

Contradiction chains are strongest at the end of a solve, when most cells are filled and propagation is fast, and at the start of a genuinely hard puzzle, when a two-candidate cell can split the puzzle decisively.

They are weakest in the middle, when propagation is deep and the branch is expensive to unwind.

The [solver](/kakuro-combinations) handles this automatically with a bounded search, and labels any step that required a branch as a guess so you can see exactly where a solve needed one.`,

  "hardest-kakuro-puzzles": `Ask solvers what makes a Kakuro hard and most will say grid size. That is wrong, and it is why people are surprised by a 7×7 that takes an hour and a 15×15 that takes twenty minutes.

## What actually makes a puzzle hard

**Starting information.** A grid where the opening moves are all unique combinations is easy regardless of size. A grid with no forced openings requires candidate work from move one.

**Run length distribution.** Grids dominated by four- and five-cell runs with mid-range totals are harder than grids with many short runs, because short runs generate forced digits.

**Clue total selection.** A setter can make a grid artificially hard by avoiding extremes. If no clue is a minimum or maximum for its length, the opening requires technique rather than recall.

**Technique depth required.** The single strongest predictor. A grid solvable by unique combinations alone is easy; one requiring contradiction chains is hard, no matter its size.

**Symmetry and removal.** Grids that are visually symmetrical are often easier, because the setter removed clues in a balanced way. Asymmetric clue placement tends to produce harder solves.

## The size myth

Larger grids do require more bookkeeping, and bookkeeping is a real difficulty — it is just a different one. A 15×15 grid taxes memory and pencil-mark discipline. A 7×7 grid taxes deduction.

If you want to practise deduction, choose compact grids with unfriendly clues. If you want to practise endurance, choose large grids with generous cell size in print.

## Puzzles that are hard by construction

Some published puzzles are deliberately built to defeat specific techniques:

- **No unique combinations at all.** Every clue has at least two valid digit sets.
- **Long runs only.** A grid built entirely from five- and six-cell runs has no short-run footholds.
- **Minimal clue density.** Fewer black cells means longer runs and fewer constraints per cell.
- **Symmetric totals.** Every clue in a row or column shares a total, which removes the information asymmetry solvers rely on.

These are rare in mainstream books and common in puzzle-competition settings.

## How to approach a genuinely hard grid

1. **Map the forced moves first, even if there are none.** Knowing there are no uniques is information: it tells you to start candidate work immediately rather than scanning.
2. **Work the long runs for exclusions.** High combination counts still give strong exclusion ranges.
3. **Find the densest crossing cluster.** Regions where many runs meet have the most constraint per cell.
4. **Accept a branch if you must**, but record it. See [contradiction chains](/learn/kakuro-contradiction-chains).
5. **Validate constantly.** Hard grids are where a single early error becomes unrecoverable.

## The tell that you are stuck versus the puzzle being hard

If you have scanned for unique combinations, hidden singles and intersections across the whole grid and found nothing, the puzzle is hard — not your fault. If you have scanned only the region you are focused on, you probably have not scanned enough.

A useful habit: after any stall, do one full-grid sweep before concluding the puzzle needs advanced technique. It takes a minute and prevents most false "impossible" conclusions.

## Practising hard puzzles

The [solver](/kakuro-combinations) will solve anything you can enter, but the learning value is in the step log — it shows exactly which technique was required at each point, which is the fastest way to see what a hard puzzle actually demanded.

The [difficulty guide](/learn/kakuro-difficulty-explained) explains how the solver rates grids, and the [techniques guide](/kakuro-techniques) is the reference for anything the step log labels as advanced.

## Why setters make puzzles hard on purpose

Difficulty is a design decision, not an accident. Understanding the setter's tools helps you recognise what a puzzle is testing.

**Removing easy clues.** A setter can take a perfectly ordinary grid and delete the two or three extremes that would have given a foothold. The result is the same layout with a much longer opening phase.

**Choosing mid-range totals.** Replacing a two-cell 3 with a two-cell 10 keeps the run length identical while adding three valid combinations. Small substitutions compound across a grid.

**Lengthening runs.** Merging short runs into longer ones reduces the number of constraints per cell. Fewer black cells is not always harder, but it reliably removes short-run footholds.

**Breaking symmetry.** Symmetrical clue placement tends to produce smoother solves, because balanced structure gives more crossing opportunities. Asymmetric grids often force longer chains.

## The mindset for a hard grid

The instinct on a hard puzzle is to search harder — to stare longer at the same region. That is almost always the wrong response.

Hard puzzles need *breadth* rather than depth. Sweep the entire grid for forced moves before committing to any region. If there are no forced moves, work the longest runs for exclusions rather than the shortest for placements. And when one region stalls, move rather than grind.

The solvers who finish hard grids quickly are not seeing more per cell. They are covering the whole grid more evenly and returning to stalled regions only when new information has arrived.

## A realism note

If a printed puzzle claims a difficulty that does not match your experience, trust your experience over the label. Difficulty ratings are inconsistent across publishers — see the [difficulty guide](/learn/kakuro-difficulty-explained) for why. A "hard" puzzle you solve in ten minutes is not evidence you missed something; it may simply be a medium puzzle with an ambitious label.`,

  "kakuro-vs-sudoku": `Kakuro and Sudoku both use the digits 1 to 9 and both appear on the same puzzle pages, which leads people to assume they are variations on one idea. They are not. The constraints are different in kind, and that difference shapes everything about how they are solved.

## The constraints

**Sudoku:** place 1 to 9 in each row, column and box with no repeats. The digits have no arithmetic meaning — you could replace them with nine colours.

**Kakuro:** place digits so each run sums to its clue, with no repeats within a run. The digits have arithmetic meaning; the totals are the entire puzzle.

This is the fundamental difference. Sudoku is a positional constraint problem. Kakuro is an arithmetic constraint problem that happens to use a grid.

## Difficulty curves

Sudoku difficulty comes from how many elimination techniques are needed. Easy puzzles fall to naked and hidden singles. Hard ones need pointing pairs, X-wings, fish patterns and chains.

Kakuro difficulty comes from combination rarity and run structure. Easy puzzles have many unique and near-unique totals. Hard ones have long runs with mid-range totals and few extremes.

The curves feel different in practice:

- Sudoku starts slow and accelerates — early moves are sparse, then the grid collapses.
- Kakuro starts fast — unique combinations give immediate placements — then slows in the middle.

That is why many solvers find Kakuro more satisfying on easy puzzles and Sudoku more satisfying on hard ones.

## Skill transfer

**Transfers well:** candidate elimination, naked singles, hidden singles, the discipline of not writing possibilities as facts.

**Does not transfer:** almost everything positional. X-wings, pointing pairs, box-line reductions and fish patterns have no Kakuro equivalent, because Kakuro has no unit constraint spanning a whole row.

**Transfers in reverse:** combination arithmetic has no Sudoku analogue at all. Kakuro solvers who move to Sudoku often find the lack of arithmetic feedback disorienting.

## Which is harder?

Neither, in general. But the difficulty is distributed differently:

- Kakuro is more approachable for people confident with mental arithmetic, and harder for people who find addition under time pressure stressful.
- Sudoku is more approachable for pattern-spotters, and harder for people who dislike scanning for shapes.

There is also a guessing question. Both puzzle types are designed to be solvable without guessing, but Kakuro's cross-sum structure lets you disprove candidates concretely by summing, which some solvers find more satisfying than Sudoku's pattern eliminations.

## Time characteristics

A 9×9 Sudoku typically takes 5 to 20 minutes depending on difficulty. A 9×9 Kakuro takes 10 to 40 minutes, because the arithmetic reasoning per cell is heavier and the candidate sets are larger.

Per cell, Kakuro is slower. Per unit of insight, many solvers find it higher.

## Notation differences

Sudoku solvers use candidate notation heavily — small digits in every cell corner. Kakuro solvers use it selectively, because combination knowledge often replaces per-cell candidates entirely.

That is a real workflow difference. If you are used to writing full candidate grids, Kakuro will feel like less writing and more thinking, which is either the appeal or the obstacle depending on your preference.

## Which to choose

- **Choose Kakuro** if you enjoy arithmetic, want a puzzle that gives immediate footholds, or are practising mental addition.
- **Choose Sudoku** if you enjoy pattern recognition, prefer pure logic without numbers, or want faster puzzles.
- **Do both** if you want to exercise different reasoning styles. They interfere less than you would expect, and the candidate-discipline habits carry across.

The [how-to-solve guide](/how-to-solve-kakuro) covers the Kakuro side from scratch, and the [combinations reference](/kakuro-combinations) is the piece with no Sudoku equivalent.`,

  "kakuro-vs-cross-sums": `If you have solved a "cross sums" puzzle and a Kakuro puzzle, you may have noticed they are the same thing. This is the short history of the names and whether any rule differences exist.

## The short answer

Cross sums and Kakuro are the same puzzle type. Cross sums is the older English name; Kakuro is the Japanese name that became dominant internationally.

You will also see: Cross Sums, Kakkuro, Kakuro, Cross Addition, and Sum Crossword. All describe grids where runs of digits sum to printed clues with no repeats.

## Why the names diverged

Cross-sum puzzles appeared in American puzzle publications in the mid-twentieth century under names like "Cross Sums" and "Cross Addition." The format spread through puzzle magazines without a single standardised name.

In Japan, the puzzle was adopted and renamed, following the pattern used for many imported puzzles (Sudoku being the most famous example). The name Kakuro is generally understood as an abbreviation of a Japanese phrase meaning roughly "to add across," though the exact etymology is debated.

When Kakuro became internationally popular in the 2000s, the Japanese name travelled with it, and "cross sums" became the retro name for the same thing.

## Are the rules identical?

In essentially all published versions, yes. The four rules are:

1. Fill white cells with digits 1 to 9.
2. Each across run sums to its clue.
3. Each down run sums to its clue.
4. No digit repeats within a run.

Variants exist — some children's versions restrict digits to 1 to 5, some use larger grids — but these are difficulty variants, not rule differences, and they appear under both names.

## The one place conventions differ

Clue placement conventions are consistent: upper-right for across, lower-left for down. But the *rendering* varies — some publishers use a diagonal split line, others use corner positioning without a line. The reading is the same either way.

If you are transcribing from an unfamiliar source and the clues seem contradictory, check which number belongs to which direction before assuming the puzzle is broken.

## Practical implications

Almost none, with two exceptions:

**Searching for resources.** Searching "cross sums" will find older puzzle books and forum posts that "kakuro" will not, and vice versa. If you are looking for a specific puzzle or technique discussion, try both.

**Buying books.** Older cross-sum collections are often cheaper and contain puzzles of identical construction. There is no quality difference attributable to the name.

## The bottom line

If you can solve one, you can solve the other. The vocabulary in this site's guides follows the Kakuro convention because that is what most current solvers search for, but every technique applies identically to cross sums.

The [rules page](/kakuro-rules) states the rule set in full, and the [history page](/learn/history-of-kakuro) covers how the puzzle spread. If you want to see the equivalence directly, enter a cross-sum puzzle into the [solver](/kakuro-combinations) — it will handle it exactly as it handles any Kakuro grid, because the constraint structure is identical.`,

  "large-kakuro-grids": `A 15×15 Kakuro is not fifteen times harder than a 5×5. It is harder in a specific, manageable way: bookkeeping. Once you accept that, large grids become a discipline problem rather than a deduction problem.

## What actually changes with size

**More regions.** A large grid has independent clusters that can be solved in any order. That is an advantage — it gives you somewhere to go when one region stalls.

**Longer runs.** More cells means longer runs on average, which means higher combination counts and weaker per-clue information.

**More candidate tracking.** The real cost. Holding candidates for 100+ cells in your head is not feasible, so you need a notation system or a digital tool.

**Cascade risk.** One error propagates further before you notice it, because there are more cells between the mistake and the visible contradiction.

## A workflow that works

### 1. Sweep the whole grid for unique combinations before anything else

Do not start solving region by region. Sweep every clue once, place everything forced, and note where the dense clusters are.

### 2. Pick the densest cluster and work it to exhaustion

Dense clusters — many short runs meeting — produce the most placements per minute. Solve one until it stalls completely.

### 3. Move to the next cluster rather than pushing through a stall

This is the key discipline. On a small grid you can afford to grind a stalled region. On a large grid you cannot; the stalled region usually needs information from elsewhere.

### 4. Only use pencil marks where you need them

Full candidate notation on a 15×15 grid consumes enormous effort. Use it selectively: mark candidates only in cells where you are actively reasoning, and erase when resolved.

### 5. Validate at every cluster boundary

Before moving regions, check that all completed runs in the old region still sum correctly. Catching an error at a boundary is far cheaper than catching it after it has propagated.

## The transcription problem

Most large-grid failures come from transcription, not deduction. Entering 40 clues by hand into a grid produces errors at a predictable rate.

Digital tools help enormously here. The [solver](/kakuro-combinations) validates the grid before searching and reports which run fails, which catches mistyped clues before you invest an hour. For a printed puzzle you are solving offline, do a validation pass with a calculator before starting: sum each run you have entered and compare against the clue.

## Knowing when to leave a region

A region is stalled when every cell in it has two or more candidates and no hidden singles exist. At that point more scanning produces nothing.

The signal to leave is this: **if you have swept the region twice with no placement, it needs external information.** Move on. New placements elsewhere will reduce candidates here, often dramatically.

## Speed expectations

Rough guide for a solver comfortable with the technique ladder:

| Grid | Typical time |
|------|--------------|
| 9×9 easy | 8–15 min |
| 11×11 medium | 20–35 min |
| 15×15 medium | 45–90 min |
| 21×21 hard | 2–4 hours |

Large grids scale worse than linearly because of bookkeeping, not deduction. If your times are far outside these ranges, the bottleneck is almost always notation discipline rather than technique knowledge.

## The one habit that matters most

Keep forced placements and tested assumptions visually distinct. On a large grid, a forgotten assumption becomes a lost hour. Mark assumed digits differently, write down the branch, and undo cleanly.

The [techniques guide](/kakuro-techniques) covers contradiction chains, which is where this discipline matters most, and the [speed tips](/learn/kakuro-speed-tips) cover the habits that make large solves faster.`,

  "kakuro-speed-tips": `Most solvers who improve their Kakuro times do not learn new techniques. They change how they scan. These are the habits that separate a four-minute solve from a twelve-minute one on the same puzzle.

## 1. Sweep uniques first, always

The single highest-yield habit. Before touching any cell, sweep every clue for unique combinations and place them all. A complete sweep takes thirty seconds and often resolves a third of an easy grid.

Solvers who "start somewhere" spend those thirty seconds staring at an arbitrary cell.

## 2. Scan runs, not cells

When no unique combinations remain, the productive scan is run-by-run, not cell-by-cell. For each run: what digits still need placing, and how many cells can hold each?

Cell-by-cell scanning finds naked singles. Run scanning finds hidden singles. On medium grids, hidden singles are more common.

## 3. Intersect at short crossings first

Not all crossings are equal. A cell where a two-cell run meets a three-cell run is far more constrained than a cell where two five-cell runs meet.

Prioritise by run length, shortest first. Twenty seconds of prioritisation saves minutes of unproductive intersection.

## 4. Stop when a region stalls

If you have swept a region twice with no placement, leave. Continuing to stare is the most common time sink in Kakuro. New digits elsewhere reduce candidates here.

## 5. Do not compute what you can recall

Intermediate solvers often recompute the combination set for a three-cell 7 every time they see one. That is four or five seconds each, and it adds up badly across a grid.

Learn the sixteen or so totals that appear most often: the extremes, the near-extremes, and the low-count middles. That recall work pays back within a week.

## 6. Write digits only when forced

Every digit written on a hunch is a debt. If it is wrong, you will spend time later discovering where the error originated, and on large grids that can exceed the time saved.

The rule: write only for unique combinations, naked singles, hidden singles, or resolved contradiction chains. Everything else stays as a note.

## 7. Validate at region boundaries, not after every cell

Checking a whole region's sums after finishing it costs ten seconds. Checking after every placement costs far more in total and interrupts flow.

Find the cadence that catches errors before propagation without constant interruption. Region boundaries are a good default.

## 8. Keep your notation consistent

Mixing pencil marks, mental notes and margin scribbles produces errors. Pick one system and use it for the whole solve.

On paper: small digits in the corner for candidates, plain digits for placed. Digitally: candidates as notes, placed digits as entries.

## 9. Learn the complement symmetry

Every combination has a mirror: total *t* at length *n* mirrors to *10n − t* with each digit replaced by ten minus itself.

So two-cell 4 is (1,3) and two-cell 16 is (7,9). Knowing one gives you the other for free. This halves your recall burden.

## 10. Time yourself, but only sometimes

Timing every solve creates pressure that hurts learning. Time one solve a week to track progress; solve the rest untimed.

When you do time, note where the time went rather than just the total. A solve that took twelve minutes because of one five-minute stall is a different problem from one that took twelve minutes of steady work.

## What good times look like

For a solver comfortable with hidden singles and intersection:

- 5×5 easy: under 2 minutes
- 7×7 easy: under 4 minutes
- 9×9 medium: 8–12 minutes
- 11×11 medium: 20–30 minutes

If you are consistently at double these, the bottleneck is usually scan order rather than technique knowledge. Practise the sweep-first habit specifically.

## The counter-intuitive one

Speed comes from slowing down at the start. The thirty-second unique sweep feels like a delay and is the largest single time saver available. Every intermediate solver who breaks a plateau breaks it there.

The [techniques guide](/kakuro-techniques) is the reference for what to scan for, and the [practice plan](/learn/kakuro-practice-guide) structures the repetition that makes scanning automatic.`,

  "kakuro-beginner-mistakes": `Nearly every failed Kakuro solve comes from one of a small set of habits. None of them are about intelligence or technique knowledge. All of them are fixable in a session.

## 1. Forgetting the no-repeat rule

The most common error by a wide margin. A run of three cells totalling 12 feels like it could be 4-4-4, and it cannot. Digits must be distinct within a run.

This mistake often shows up as a contradiction far from where it was introduced, which makes it hard to trace. The fix: before writing any digit, check it against the other cells in both crossing runs.

## 2. Reading the clues backwards

Across is upper-right, down is lower-left. It is a universal convention, and it is easy to reverse when transcribing a grid quickly.

If a puzzle seems impossible, check this first. A grid with reversed clues will frequently be solvable-looking but contradictory, which is a distinctive symptom.

## 3. Skipping the validation pass

Entering clues into a solver without checking them wastes more time than checking would. A single mistyped total makes the whole grid unsolvable, and the solver will search for seconds before reporting failure.

The [solver](/kakuro-combinations) validates before searching and names the failing run, which turns a frustrating "no solution" into a specific correction. Use it.

## 4. Treating a candidate as a placement

Writing a digit because it is *possible* rather than because it is *required* is the deepest beginner error. It is also the most seductive, because it feels like progress.

The discipline: only unique combinations, single candidates, hidden singles, and resolved branches justify writing a digit. Everything else is a note.

## 5. Scanning cells instead of runs

Beginners look at individual cells and ask "what could go here?" Experienced solvers look at runs and ask "where must this digit go?"

Both questions are useful, but the second is more productive once candidate sets widen. If you are stuck staring at cells, switch to runs.

## 6. Ignoring long runs

Long runs look intimidating because they have many combinations. In practice they are often the best source of exclusions, because their digit range is tightly bounded.

An eight-cell run has only nine possible totals. That is more constraint than it appears, and beginners skip it entirely.

## 7. Not re-scanning after placements

Kakuro cascades. A placement at one end of the grid can create a unique combination three cells away. Beginners place a digit and then continue from the same spot rather than re-sweeping.

The habit: after any placement, re-check the two runs crossing that cell, then their neighbours. Two steps usually resolves the cascade.

## 8. Giving up on a region too early — or too late

Both errors exist. Leaving a region after one scan is premature; grinding a genuinely stalled region for ten minutes is equally wasteful.

The rule of thumb: sweep the region twice. If nothing appears, leave. If something appears on the second sweep, it is not stalled.

## 9. Using a solver before trying

Running a grid through a solver before attempting it converts a learning opportunity into a lookup. The [step explanations](/kakuro-combinations) are valuable after a genuine attempt, and nearly worthless before one.

The productive use: attempt, get stuck, then step through the solution and find the exact point where your reasoning diverged.

## 10. Not writing anything down on hard grids

On small grids, mental solving works. On large ones it does not, and solvers who refuse to use pencil marks hit a ceiling around 11×11.

Candidates, assumptions, and forced placements need somewhere to live. Paper or a digital note field, it does not matter — but holding 50 candidates in your head does not scale.

## The pattern behind all ten

Every mistake on this list is a failure of bookkeeping rather than reasoning. Kakuro's deductions are individually simple; the difficulty is in tracking them accurately.

That is why the fix for most beginners is process, not technique. The [how-to-solve guide](/how-to-solve-kakuro) sets out the process, and the [techniques guide](/kakuro-techniques) is the reference once the basics are habitual.`,

  "kakuro-practice-guide": `Twenty minutes a day is enough to move from hesitant beginner to confident solver in about a month. The structure matters more than the total time.

## Why daily beats weekly

Combination recall is the bottleneck for most beginners, and recall improves with spaced repetition, not with volume.

Four weekly sessions of ninety minutes each produce noticeably worse recall than twenty minutes daily. The mechanism is straightforward: you re-encounter the same totals across more separate days, which is what builds automatic retrieval.

## The four-week plan

### Week 1: 5×5 and 6×6, untimed

Goal: rebuild the habit of scanning for unique combinations before anything else.

- Two grids a day, small.
- No timing.
- After each, note which technique resolved the most cells.

The point of week one is not speed. It is making the unique sweep automatic.

### Week 2: 7×7, light timing

Goal: add hidden singles to your scan.

- Two grids a day, 7×7.
- Note the time, but do not optimise for it.
- When stuck, stop and identify which technique *would* have worked rather than looking at the solution immediately.

Week two is where most solvers make their largest jump, because hidden singles unlock the middle of puzzles that week one could not finish.

### Week 3: 9×9, alternating easy and medium

Goal: build intersection intuition.

- One grid a day, 9×9.
- Alternate difficulty so you are not always in the same mode.
- On medium grids, note how many placements came from intersection.

### Week 4: mixed, including one large grid

Goal: consolidate and test endurance.

- 9×9 on weekdays, one 11×11 or larger on a weekend.
- Time the weekday grids only.

The large grid is not about difficulty; it is about discovering whether your notation discipline holds up.

## What to review

After each session, one question is worth more than the solve itself:

**"Where did I first get stuck, and which technique would have unstuck me?"**

Checking the [step log](/kakuro-combinations) against your own attempt answers this precisely. You can see whether you missed a unique combination, a hidden single, or an intersection — and that pattern, repeated across sessions, tells you exactly what to practise.

Most solvers discover they have one specific blind spot rather than a general weakness. Finding it is worth more than another ten puzzles.

## Common plateaus

**Plateau 1: can finish easy grids but not medium.** Almost always hidden singles. Practise scanning runs rather than cells.

**Plateau 2: can finish medium but slowly.** Almost always scan order. Practise the sweep-first habit and stop grinding stalled regions.

**Plateau 3: can finish medium but not hard.** Usually intersection discipline — specifically, not prioritising short crossings over long ones.

**Plateau 4: large grids take forever.** Notation. Start writing candidates on anything above 9×9.

## Building a practice habit that survives

The failure mode for practice plans is ambition. A plan that requires forty minutes daily gets abandoned in week two; a plan that requires fifteen survives.

Three practical constraints that help:

- **Same time daily.** Habit formation beats motivation.
- **Two grids maximum.** Completion matters more than volume.
- **Stop while it is still enjoyable.** Finishing frustrated trains you to avoid the activity.

## Using the daily puzzle

The [daily puzzle](/daily-kakuro) is designed for exactly this role: one grid a day, same for everyone, with a streak counter that makes skipping visible.

Streaks are a crude motivator and they work. A thirty-day streak is a better measure of practice consistency than any self-reported plan.

## After the first month

Once the four-week plan is complete, the useful structure changes. Rather than a fixed plan, work on one weakness at a time:

- A week of large grids to improve bookkeeping
- A week of hard puzzles to practise contradiction chains
- A week of speed runs on easy grids to sharpen scanning

Rotation beats grinding the same difficulty, because each mode exercises a different part of the skill.

The [techniques guide](/kakuro-techniques) is the reference for what each mode should be practising, and the [speed tips](/learn/kakuro-speed-tips) cover the habits that matter once accuracy is solid.`,

  "printable-kakuro-puzzles": `A Kakuro grid that prints badly is a grid you will abandon. The difference between a good print and a bad one is almost entirely cell size and margin space, and both are controllable.

## The numbers that matter

**Cell size.** 22 to 26 mm per cell is comfortable for adult pencil work. Below 18 mm, clue legibility and candidate space both suffer noticeably. Below 15 mm, most solvers start making transcription errors.

**Clue font size.** The clue digits need to be readable at a glance while you are scanning. If you have to lean in to read a total, the print is too small — a common problem with dense grids scaled down to fit a page.

**Margin space.** Leave at least 15 mm of blank margin around the grid. Candidates get written in the cells, but scratch work needs somewhere too.

## Fitting a grid to paper

A4 and US Letter both give roughly 190 mm of usable width with standard margins. That sets the practical cell size:

| Grid | Cell size at 190 mm | Comfortable? |
|------|---------------------|--------------|
| 5×5 | 38 mm | Very |
| 7×7 | 27 mm | Yes |
| 9×9 | 21 mm | Yes |
| 11×11 | 17 mm | Marginal |
| 15×15 | 12.5 mm | No |

The implication is clear: anything above 11×11 needs either landscape orientation, reduced margins, or a larger sheet. A 15×15 portrait on A4 will not be comfortable.

## Landscape for large grids

Rotating to landscape gives roughly 260 mm of usable width on A4, which brings a 15×15 grid to about 17 mm per cell — still tight, but workable.

Many published large-grid books use landscape or oversized formats for exactly this reason.

## Printing digital puzzles

If you are printing a grid from a web solver, check these before hitting print:

1. **Disable headers and footers.** Browser headers consume margin and often overlap the grid.
2. **Set scale to 100%, not "fit to page."** Fit-to-page silently shrinks grids.
3. **Use a light grid line weight.** Heavy black borders bleed at small sizes and make clue cells harder to read.
4. **Print in greyscale first** to verify the clue digits remain legible without colour.

The [combination tool](/kakuro-combinations) and solver both produce print-friendly output; the grid uses 1px lines and tabular numerals specifically so they survive scaling.

## Paper versus screen for practice

Paper advantages are real and specific:

- No notifications interrupting a candidate chain
- Unlimited scratch space
- Writing candidates by hand builds recall faster than tapping

Screen advantages are equally specific:

- Validation before you invest time
- Undo instead of erasing
- A hint at the specific cell where you are stuck

The practical combination: print for uninterrupted practice, use the [solver](/kakuro-combinations) for learning and checking. Trying to learn a new technique on paper is slower because you cannot see where your reasoning diverged.

## Making your own printables

If you want a set for a classroom or a trip:

- Four 5×5 grids per A4 page is comfortable
- Two 9×9 grids per page requires landscape
- One 15×15 per page, landscape, with reduced margins

Include the puzzle number in a corner and a small solutions section at the back. Numbering matters more than it seems — you will want to refer to "grid 14" rather than "the one with the 24 across."

## Accessibility considerations

For solvers with reduced vision or motor control, large print is not a convenience, it changes what is possible. A 9×9 grid at 26 mm per cell fits on A3, and that format genuinely works where A4 does not.

If you are producing grids for a group, offering two sizes costs nothing and is the difference between participation and exclusion for some solvers.

The [kids guide](/learn/kakuro-for-kids) covers age-appropriate sizing, and the [classroom guide](/learn/kakuro-in-the-classroom) covers formats for group use.`,

  "kakuro-for-kids": `Kakuro is genuinely good for children — it builds arithmetic fluency and careful reasoning at the same time — but only if the grid size and digit range match the child's level. A standard 9×9 will defeat most eight-year-olds.

## Why Kakuro works as a teaching puzzle

**It rewards verification.** A wrong digit produces a contradiction, not a mark from a teacher. Children discover for themselves that checking is worthwhile.

**It builds number bonds.** Repeated exposure to "which two digits make 7" builds addition fluency far more pleasantly than worksheets.

**It teaches systematic thinking.** Listing possibilities, eliminating what cannot work, and confirming a result are transferable reasoning habits.

**It has a clear success condition.** The puzzle is solved or it is not. That clarity suits children who find open-ended tasks frustrating.

## Age bands and grid sizes

**Ages 6–7:** Not yet. Wait until addition within 20 is fluent. Before that, the arithmetic load crowds out the logic, and the activity becomes arithmetic practice with extra steps.

**Ages 8–9:** 4×4 grids using digits 1 to 5 only. Restricting the digit range is the key modification: it makes the minimum and maximum sums lower and the combination sets smaller.

**Ages 10–11:** Standard 5×5 to 6×6 grids with digits 1 to 9. Most children can handle these with a brief explanation.

**Ages 12+:** Full difficulty range, sized to preference.

## How to introduce it

1. **Start with a single run.** Show a three-cell run totalling 6 and ask which digits could work. Let them discover that only 1-2-3 works.
2. **Add the no-repeat rule.** Show why 2-2-2 is not allowed. This is the rule children forget most often.
3. **Solve one small grid together**, thinking aloud. The value is in the reasoning being visible, not the answer.
4. **Hand over a 4×4.** Let them work alone, and resist correcting. The contradiction is the teacher.

## The modifications that help

**Restrict the digit range.** A 4×4 using only 1 to 5 has much friendlier combinations. This is the single most effective adjustment.

**Pre-fill some cells.** Starting with two or three cells filled reduces the initial blank-page anxiety without removing the reasoning.

**Use larger cells.** Children's handwriting is larger. 26 to 30 mm per cell is appropriate, which means a 4×4 grid fits on a page easily.

**Allow pencil.** Erasing is part of solving. Pen turns small errors into discouraging messes.

## What to watch for

**Frustration at the first contradiction.** Children often interpret a contradiction as failure. Reframe it: the puzzle is telling you where the mistake is, which is useful information.

**Skipping the sum check.** Children naturally want to move fast. The habit of checking a run's sum before moving on is worth establishing early.

**Over-helping.** The most common adult error is solving the stuck cell for them. Better to ask "which run is that cell in, and what does that run still need?"

## The arithmetic benefit

A child who solves three small Kakuro grids a day is doing sixty to eighty additions daily, in a context where accuracy matters. That is meaningful volume, and it is far better tolerated than a worksheet because the puzzle provides the motivation.

The effect is specifically on number bonds — the automatic recall of pairs summing to a target — which is the foundation for later arithmetic.

## Where to go from here

The [classroom guide](/learn/kakuro-in-the-classroom) covers group use, and the [printable guide](/learn/printable-kakuro-puzzles) covers sizing for print. The [how-to-solve guide](/how-to-solve-kakuro) is written for adults and is worth reading yourself before introducing the puzzle.

For children ready to move past small grids, the [combinations reference](/kakuro-combinations) is pitched at adults but the tables are usable as a lookup while they learn.`,

  "kakuro-in-the-classroom": `Kakuro fits a specific niche in maths teaching: it makes arithmetic practice feel like a puzzle rather than an exercise. This guide covers formats that work in a real classroom.

## What Kakuro teaches

**Number bonds.** Constant use of "which digits sum to this total" builds automatic recall of addition facts.

**Systematic listing.** Enumerating the combinations for a total is a concrete introduction to organised counting.

**Logical elimination.** Ruling out what cannot work, and understanding why, is the foundation of proof.

**Verification habits.** A run that does not sum correctly is a self-correcting signal. Students learn to check without being told.

**Persistence.** Kakuro rewards staying with a problem past the point where it stops being immediately easy.

## Formats that work

### The ten-minute starter

One 5×5 grid at the start of a lesson. Students work individually for eight minutes, then compare approaches for two.

The comparison is the valuable part. Different students find different first moves, and articulating why a move is valid is where the reasoning becomes explicit.

### The paired solve

Two students share one grid, alternating placements and explaining each one aloud before writing. The verbalisation requirement forces reasoning to be conscious.

This format is particularly effective for students who can solve but cannot explain — the explanation is the skill being practised.

### The differentiated set

Prepare three grids at different difficulty levels on the same concept. Students choose their starting level and move up when ready.

Differentiation by grid size works better than differentiation by clue count, because size affects bookkeeping load rather than reasoning difficulty.

### The error-hunt

Give students a completed grid with exactly one error and ask them to find which run is wrong. This teaches verification directly and is faster than a full solve.

## Differentiation by level

| Level | Format | Digit range |
|-------|--------|-------------|
| Beginner | 4×4 | 1–5 |
| Developing | 5×5 | 1–9 |
| Secure | 6×6–7×7 | 1–9 |
| Extension | 9×9 | 1–9 |

Restricting the digit range for beginners is the most effective single modification. It reduces both the arithmetic load and the combination counts.

## Assessment opportunities

Kakuro produces observable reasoning, which is unusual for arithmetic tasks. Two things worth looking for:

**Does the student check sums before moving on?** Verification habits transfer to every other maths topic.

**Can the student explain why a digit cannot go somewhere?** The ability to justify an elimination is a stronger signal than getting the right answer.

Both are visible in a paired solve in a way they are not in written work.

## Common classroom problems

**"I'm stuck."** Respond with a question rather than a digit: "which run is that cell in, and what digits could that run use?" Nine times in ten the student finds the move.

**Students who fill cells by guessing.** Redirect to combinations explicitly. Ask what totals the run could have.

**Mixed ability in one room.** Use the three-grid set. Fast finishers move up; struggling students are not visibly behind.

**Time pressure.** Kakuro does not compress well. A grid interrupted halfway is frustrating rather than instructive, so size the puzzle to the time available rather than the other way round.

## Materials

Print grids at 22 to 26 mm per cell. Anything smaller produces transcription errors that obscure the reasoning. Pencil, not pen — erasing is part of the process.

A visible combination reference helps early on. The [combinations page](/kakuro-combinations) works projected on a screen, and printed tables work better than memorisation for the first few sessions.

## Age and curriculum fit

The sweet spot is around ages 9 to 13, where addition is fluent but algebraic reasoning is still developing. Kakuro's system of constraints and eliminations is a useful concrete precursor to that reasoning.

For younger students, see the [kids guide](/learn/kakuro-for-kids). For print sizing, see the [printable guide](/learn/printable-kakuro-puzzles).

## One caution

Kakuro is a good activity and a poor substitute for planned instruction. It works best as a recurrent ten-minute element — a starter, a reward session, a rainy-day activity — rather than as the main content of a lesson. Used that way it is genuinely effective at building the fluency that everything else depends on.`,

  "history-of-kakuro": `Kakuro is a mid-twentieth-century puzzle that became internationally famous under a twenty-first-century Japanese name. The timeline is short, and the interesting part is why the renaming mattered so much.

## The origins: cross sums

Cross-sum puzzles — grids where runs of digits sum to printed clues — appeared in American puzzle publications in the mid-1900s. Publishers used various names: Cross Sums, Cross Addition, Sum Crosswords.

The format had no single inventor credited in the way that Sudoku is often traced to Howard Garns. It emerged as a variation on the crossword and the magic square rather than as a discrete invention.

The rules were essentially identical to modern Kakuro, minus the naming.

## The Japanese renaming

The puzzle arrived in Japan through puzzle magazines, where it was given a Japanese name. The popular explanation is that "Kakuro" abbreviates a phrase meaning "to add across" — *kaku* (to write/place) combined with a shortening referencing addition.

The etymology is genuinely uncertain and different sources give different explanations. What is not uncertain is the effect: the Japanese name, shorter and easier to trademark and market, travelled internationally far better than "cross sums."

## The international boom

Sudoku's international explosion in 2004–2005 created a market for number-logic puzzles generally. Publishers looking for the next Sudoku found Kakuro, already popular in Japan, and launched it into Western markets under its Japanese name.

The timing was fortunate. Kakuro had the two properties publishers needed: it was unfamiliar enough to feel new, and it was systematic enough to be generated in volume with dependable difficulty grading.

By the late 2000s, Kakuro appeared in most major newspaper puzzle sections and in dedicated books.

## Why Kakuro persisted when other puzzle formats did not

Most Sudoku-adjacent puzzles launched in that period faded. Kakuro persisted for a specific reason: **it produces more resistance than Sudoku at the same perceived difficulty.**

A 9×9 Sudoku takes five to fifteen minutes. A 9×9 Kakuro takes ten to forty. That longer engagement makes it stickier with committed solvers, which sustained the book market even after the newspaper boom subsided.

It also has a higher skill ceiling. Combination recall improves with practice in a way that is measurable, which supports a progression from beginner to expert that Sudoku offers but does not make as visible.

## The digital era

Kakuro translated well to digital because the arithmetic is checkable. A digital grid can validate a run instantly, undo a mistake, and explain a deduction — capabilities a paper grid cannot offer.

That is why the format survives strongly in apps and web tools while many comparable puzzle types did not. The puzzle's structure is unusually well suited to explanation, which is exactly what a solver can provide.

## What the history tells us

Two things worth taking from it.

**Names matter more than origins.** The puzzle is American in origin and Japanese in branding, and the branding is what made it international. Cross sums is the same puzzle and a far less searched term.

**Format and longevity are linked to depth.** Puzzles that can be explained have an advantage in a digital environment, because explanation is what turns a solver into a learning tool. Kakuro's combination structure is unusually explainable, which is a large part of why it is still being solved in browsers two decades after the boom.

## Further reading

The [rules page](/kakuro-rules) covers the rule set in full, and the [cross sums comparison](/learn/kakuro-vs-cross-sums) covers the naming question in more detail. If you want the solving side rather than the history, the [how-to-solve guide](/how-to-solve-kakuro) is the place to start.`,

  "best-kakuro-apps": `A native app and a web solver solve the same puzzle, but they are good at different things. The right choice depends on whether you want to play or to learn.

## What native apps do well

**Offline play.** No connection needed once installed. For commutes and flights, this is decisive.

**Touch-first input.** Well-made apps have digit pads designed for thumbs, with fast entry and immediate correction.

**Notification reminders.** For solvers building a daily habit, an app reminder is more effective than a bookmark.

**Persistent local save.** Mid-puzzle state survives the app being closed, without any account.

## What native apps do poorly

**Explanation.** Most apps return the answer, not the reasoning. A hint feature typically reveals a digit rather than naming the technique.

**Combination reference.** Few apps expose combination tables, and fewer let you query a specific length and total while solving.

**Validation before searching.** Most apps do not tell you that your entered clues are contradictory before you attempt a solve, which wastes time.

**Cross-device continuity.** Without an account, progress does not transfer. With one, it usually requires the app's own sign-in.

## What a web solver does well

A browser-based solver like the one on this site specialises in the things native apps neglect:

- **Step-by-step explanation** with the technique named at each step
- **Live combination analysis** for any run you select
- **Validation** that catches contradictory clues before searching
- **Photo import** with a correction step before solving
- **No installation** — works on any device, including ones you do not own

The trade-off is that a web app needs a connection for anything beyond the core solve, and browser storage is less durable than local app storage.

## Choosing by use case

**Commuting, poor signal, want to play:** native app.

**Learning techniques, want to understand why:** web solver.

**Checking a puzzle from a book or newspaper:** web solver, because validation catches transcription errors before you invest time.

**Daily habit with reminders:** native app for the reminder, web for the [daily puzzle](/daily-kakuro) when you want a shared leaderboard.

**Mixed:** both. They are not in competition; the use cases barely overlap.

## What to check in an app before installing

- Does it have an undo that goes back more than one move?
- Does it show the current run's remaining sum?
- Does it validate clue entry, or will it silently fail on a contradictory grid?
- Is the digit pad sized for thumbs, or does it require precise tapping?
- Does it work offline for solving, or only for loading?

The last one is where apps vary most and matter most.

## The privacy consideration

Many free puzzle apps monetise through aggressive advertising, which interrupts a solving flow badly. A Kakuro solve is a long uninterrupted chain of reasoning; an interstitial at minute twelve destroys it.

If you are choosing a free app, check whether ads appear mid-puzzle. If they do, that is a genuine reason to prefer a paid version or a web tool.

## The honest summary

Native apps are better at playing. Web solvers are better at learning. If you already know the technique ladder and want to solve on a train, an app is the right tool. If you are still building the skill, the [step explanations](/kakuro-combinations) on a web solver will teach you more in a week than an app's hint button will in a year.

For the evaluation criteria that matter when comparing solvers specifically, see [what to look for in a Kakuro solver](/learn/best-kakuro-solvers).`,

  "best-kakuro-solvers": `Most Kakuro solvers do the same thing: you enter a grid, it returns a completed grid. The differences that matter are all in what happens around that core — validation, explanation, and input methods.

## The five features that separate solvers

### 1. Clue validation before solving

A good solver checks that the entered grid is well-formed before searching: run lengths within 1 to 9, totals within the valid range for their length, no contradictory crossings.

A bad solver searches anyway and reports "no solution" without telling you which clue is wrong. On a hand-transcribed 11×11, that is the difference between a thirty-second fix and a forty-minute hunt.

**What to look for:** specific error reporting, naming the cell or run that failed.

### 2. Step-by-step explanation

The single most important feature for learning. A solver that shows each placement with the technique and the numbers involved turns a solve into a worked example.

**What to look for:** per-step labels, the ability to jump to a specific step, and explanations that name the run and clue rather than just the digit.

### 3. Combination analysis

Given a selected run, show the valid digit sets, the count, which digits are always included, and which are excluded.

**What to look for:** live updating as you edit the grid, and coverage of all lengths from 2 to 9.

### 4. Input validation and undo

Digit entry must reject duplicates within a run immediately, or at least flag them. Undo must go back more than one move.

**What to look for:** visual indication of a conflicting entry, not silent acceptance.

### 5. Photo import with correction

Useful for puzzles from books and newspapers. The critical part is the correction step — automatic parsing is imperfect, and a solver that does not let you fix the parsed grid is worse than manual entry.

**What to look for:** an editable preview before solving, not a direct solve from the photo.

## What is not worth paying for

**Solve speed.** Every solver is fast enough. A 21×21 grid solves in well under a second on any modern device.

**Extra grid sizes.** Any well-built solver handles 21×21. Size limits are artificial.

**Themed skins.** Cosmetic.

## Free versus premium, honestly

The core solve should be free — it costs almost nothing to run and gating it produces no goodwill. Reasonable premium features are:

- Unlimited step explanations (the computation is trivial; the gating is a business choice)
- Larger grid sizes
- Unlimited saved puzzles
- Ad removal
- Export and print

Unreasonable gating: putting the solution itself behind a paywall, or limiting solves per day.

## What this site does

For transparency, since this is a comparison page: the [solver here](/kakuro-combinations) validates before solving with specific error reporting, shows every step with its technique, provides live combination analysis for any selected run, and offers photo import with a mandatory correction step. The core solve is free; step explanations beyond the first few and grids above 9×9 are part of a paid tier, which funds the site.

## How to evaluate any solver in two minutes

1. Enter a valid grid with one intentionally wrong clue total. Does it tell you which run is wrong?
2. Solve a small grid. Does it explain the steps, or only show the answer?
3. Enter a duplicate digit in a run. Does it warn you?
4. Select a cell. Does it show the combination analysis for that cell's runs?
5. Try the grid on a phone. Is the digit pad usable with a thumb?

Five checks, two minutes, and you will know whether the tool teaches you anything.

## The bottom line

The difference between solvers is not the answer. It is everything around the answer: whether you learn from the solve, whether your errors get caught before they cost you time, and whether the interface works on the device you actually use.

The [solver tour](/learn/kakuro-solver-guide) covers the controls on this site, and the [combinations reference](/kakuro-combinations) is usable standalone if you only want the tables.`,

  "kakuro-difficulty-explained": `Kakuro difficulty labels are inconsistent across publishers, and grid size is the weakest signal anyone uses. This page explains what actually distinguishes an easy puzzle from a hard one, and how this site rates grids.

## The four factors

### 1. Technique depth required

The strongest predictor by a wide margin.

- Solvable with unique combinations only → easy
- Requires hidden singles → medium
- Requires intersection chains → medium to hard
- Requires contradiction chains → hard to expert

A puzzle that needs a contradiction chain is hard regardless of its size. A 5×5 that needs one is harder than a 9×9 that does not.

### 2. Starting information

How many forced moves exist at the start?

A grid with several unique combinations gives immediate footholds. A grid with none forces candidate work from move one, which is a different and slower experience.

Publishers who want a "gentle" puzzle ensure at least a handful of forced openings. Publishers who want difficulty remove them deliberately.

### 3. Run length distribution

Short runs (2–3 cells) generate forced digits because their combination counts are small. Long runs (5+ cells) generate exclusions because their combination counts are large.

- Many short runs → easier
- Dominated by long runs → harder
- Mixed → medium

This is why two grids of identical size can differ dramatically in difficulty.

### 4. Combination rarity of the chosen totals

A setter controls difficulty by choosing clue totals. Using extremes and near-extremes makes a grid easy. Using mid-range totals with high combination counts makes it hard even with the same grid layout.

## The factors people overrate

**Grid size.** Larger grids are harder to *track*, not harder to *reason about*. A dense 15×15 with many short runs is often easier per move than a compact 7×7 with only long runs.

**Number of clues.** More clues does not automatically mean easier — it depends which totals were chosen. Ten unhelpful clues can be harder than six forced ones.

**Visual density.** A grid that looks busy is not necessarily hard. It may simply have many short runs, which is easy.

## How this site rates grids

The [solver](/kakuro-combinations) rates difficulty by tracking which techniques a solve actually required:

- **Easy:** resolved by unique combinations and naked singles
- **Medium:** required hidden singles or intersection reasoning
- **Hard:** required at least one branch point
- **Expert:** required multiple branch points

That is a technique-depth measure rather than a size measure, which is more useful for choosing what to practise. A 9×9 rated easy will genuinely be easy; a 7×7 rated expert will genuinely require advanced technique.

## Matching practice to rating

If you are building skill, use the rating rather than the size to choose grids:

- Practising unique-combination spotting: choose easy grids of any size
- Practising hidden singles: choose medium grids
- Practising intersection: choose medium grids with long runs
- Practising branch discipline: choose hard grids

Choosing by size and ignoring the rating is the most common reason practice feels unproductive — you end up doing bookkeeping work when you meant to practise deduction.

## Why publishers disagree

Different publishers rate by different measures. Some use grid size alone, some use solve time in testing, some use technique depth. None of these are wrong, but they are not comparable across publishers.

A "hard" 9×9 from one publisher may be easier than a "medium" 9×9 from another. The rating is only meaningful relative to that publisher's own scale.

## Practical guidance

When choosing a puzzle:

1. Look at the clue totals first. Many extremes → easy.
2. Look at run lengths. Many short runs → easy.
3. Look at technique requirements if stated.
4. Ignore size except as a bookkeeping consideration.

The [hardest puzzles guide](/learn/hardest-kakuro-puzzles) covers what makes a grid genuinely difficult, and the [techniques guide](/kakuro-techniques) explains the techniques that map to each difficulty tier.`,

  "kakuro-solver-guide": `This is a short tour of every control on the solver page, in the order you will use them.

## Entering a grid

**Grid size.** Use the size selector at the top left. Sizes run from 5×5 to 21×21. Changing size resets the grid, so choose before entering clues.

**Clue cells.** Black cells hold up to two totals. Click the upper-right area to enter the across total, and the lower-left area to enter the down total. Valid totals are 3 to 45, and the field rejects anything outside that range.

**White cells.** Select a cell and type a digit 1–9, or use the digit pad below the grid. Pressing the same digit again clears it.

**Keyboard.** Arrow keys move the selection. Digits place. Backspace clears. Escape deselects. This is much faster than tapping for desktop use.

## Checking the grid

The solver validates continuously. Two things are checked:

1. **Clue validity.** Every run's total must be reachable given its length. A two-cell 2 or a three-cell 30 is rejected immediately.
2. **Contradictions.** If a cell's across run and down run have no digit in common, the cell is flagged.

Invalid cells appear with a red outline, and the specific problem is named below the grid. Fixing the named run resolves it — you do not need to hunt.

This validation is the reason to enter clues here rather than solving on paper first: a mistyped total is caught in a second rather than after twenty minutes of work.

## Solving

Press **Solve**. The solver searches for a solution and, once found, generates a step log describing how it got there.

If no solution exists, you get a specific message rather than a generic failure. The most common causes are a mistyped clue total and reversed across/down assignment (upper-right is across, lower-left is down).

## Stepping through the solution

Once solved, the step panel appears on the right.

- **Previous / Next** move one step at a time.
- **Play** steps through automatically at about one second per step.
- **Clicking any step** in the list jumps to it.

Each step names the technique and the numbers involved: which cell, which run, which clue total. That is the point of the tool — a solved grid alone teaches nothing, but a sequence of justified deductions is a worked example.

Free accounts see the first five steps. Premium shows the full log.

## Combination analysis

Select any white cell and the combination panel shows:

- The across run's length and total, with its valid digit sets and count
- The down run's length and total, the same way
- Which digits appear in every combination for each run
- Which digits appear in none

This is the feature most useful for learning. It answers "why can this cell not be 7?" directly, rather than requiring you to derive it.

## Saving and sharing

**Share** produces a URL encoding the clue grid. Anyone opening it sees your puzzle ready to solve. Useful for sharing a puzzle from a book with someone else.

**Save** stores the grid to your account. Free accounts can save three puzzles; premium is unlimited. Saved puzzles appear on your [stats page](/stats) and can be resumed.

## Importing from a photo

**Import from photo** accepts an image of a printed puzzle. The model transcribes the clue cells, and you get an **editable preview** before anything is solved.

The correction step is mandatory by design. Automatic transcription of small printed clue digits is imperfect, and a solver that silently solves a misread grid is worse than useless. Check the preview against the original, fix anything wrong, then apply.

Photo import uses AI quota. Free accounts get a small daily allowance; premium accounts get more.

## Difficulty and stats

After solving, the stats panel shows elapsed time, step count, and a difficulty rating derived from the techniques the solve actually required. The rating is technique-based rather than size-based, so a 9×9 can be rated easy and a 7×7 expert.

If you are signed in, solves are recorded and appear on your [stats page](/stats), with personal bests, streaks and a difficulty breakdown. Daily puzzle results appear on the [leaderboard](/leaderboards).

## A suggested first session

1. Load the default 9×9 grid, which is pre-filled with a valid puzzle.
2. Press Solve.
3. Step through the first five steps and read each explanation.
4. Select a cell mid-solve and look at the combination panel to see why its candidates are what they are.
5. Then clear the grid and enter a puzzle of your own from a book.

That sequence takes about five minutes and covers every feature you will use regularly.

For the theory behind what the step log is showing you, see the [techniques guide](/kakuro-techniques).`,
};
