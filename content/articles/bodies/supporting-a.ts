/**
 * Supporting article bodies, part A (combinations + single-technique guides).
 * Written to the house standard: 1,000-1,500 words, H2/H3 structure, a worked
 * example, one callout box, a summary and a solver call-to-action.
 */
export const supportingBodiesA: Record<string, string> = {
  "two-cell-combinations": `Two-cell runs are where most people learn Kakuro, and there is a good reason for that. There are only fifteen possible totals, four of them are completely forced, and the whole table fits in your head after a few puzzles.

Get these fifteen totals into memory and you will solve easier grids noticeably faster. Here is the full table, plus how to actually use it at a crossing.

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

Notice the shape of the counts: 1, 1, 2, 2, 3, 3, 4, 4, 4, 3, 3, 2, 2, 1, 1. It rises to a plateau in the middle and falls away at both ends. That symmetry is not a coincidence — it comes from the way digits pair up around 10.

## What the forced entries give you

Four totals resolve without looking at anything else on the grid:

- **3** must be 1 and 2
- **4** must be 1 and 3
- **16** must be 7 and 9
- **17** must be 8 and 9

When you spot one of these, place both digits immediately. There is no case to be made for any alternative. On an easy puzzle these four totals are often the entire opening phase.

### Why 4 is more useful than it looks

A two-cell 4 forces a 1 and a 3, but it also tells you something valuable: *the cell cannot contain 2*. If that cell crosses another run whose only options are 2, 5 and 7, you have just eliminated everything and proved your transcription is wrong.

That is the everyday value of a forced total — not just placing digits, but catching errors before they cost you a twenty-minute solve.

## Using exclusions in the middle of the table

The totals with two combinations are almost as useful. A two-cell 5 is either 1,4 or 2,3. Nothing is placed, but every cell in that run now excludes 5, 6, 7, 8 and 9.

That matters most at a crossing. Say a cell belongs to a two-cell 5 across and a three-cell 7 down. The down run is uniquely 1, 2, 4. Intersect {1,2,3,4} with {1,2,4} and you are left with 1, 2 and 4 — the 3 is gone. One look at two clues, and a third of the candidates disappear.

:::tip
Learn the four forced two-cell totals (3, 4, 16, 17) and the two-cell runs with only two combinations (5, 6, 14, 15). That is eight of fifteen totals, covering the majority of two-cell clues you will actually meet.
:::

## A worked example

Here is a small fragment you can reason through in about thirty seconds.

An across run of two cells prints 16. Underneath, one of those two cells starts a down run of three cells printed 7.

**Step one:** the across 16 is forced — 7 and 9. Both cells are now known as a set.

**Step two:** the down run of three totalling 7 is forced — 1, 2, 4.

**Step three:** the shared cell belongs to both runs. It must be in {7,9} and in {1,2,4}. There is no overlap.

That means the grid is contradictory, or — far more likely — one of the two totals was misread. Check both clue cells against the original puzzle before going any further.

This is exactly the check a good solver performs automatically: it validates the clue structure before searching, so you learn about the mistyped total in a second rather than after twenty minutes of wasted work.

## Which totals to memorise first

If you only learn six entries, learn these:

1. **3** = 1,2 (forced)
2. **4** = 1,3 (forced)
3. **16** = 7,9 (forced)
4. **17** = 8,9 (forced)
5. **5** = 1,4 or 2,3 (excludes 5–9)
6. **15** = 6,9 or 7,8 (excludes 1–5)

Those six cover the totals puzzle setters reach for most often, because they constrain the most. The four in the middle of the range — 9, 10 and 11 — appear frequently too, but you can derive them quickly and they rarely decide a cell on their own.

## Where two-cell runs appear on a grid

Short runs cluster near the edges of the white area and wherever a setter wants to guarantee you a foothold. A grid with no two-cell runs is meaningfully harder than one with several, and this is one reason difficulty correlates with grid density rather than raw size.

If you are stuck on a larger grid, check whether you have actually scanned for two-cell runs or whether you have been drawn to the more visually interesting long ones.

## What to take away

Two-cell runs are the cheapest deductions in Kakuro. Four totals are forced, four more have only two possibilities, and the rest give you strong exclusions. Learn the eight useful entries and the rest of the table follows from the symmetry.

When you want to check a total while solving, the [combination helper](/kakuro-combinations) shows every pair for any sum instantly, and the [free Kakuro Solver](/kakuro-combinations) will show you exactly where each forced pair fits in a real grid.`,

  "three-cell-combinations": `Three-cell runs are the workhorse of Kakuro. They are long enough to have interesting totals and short enough that the combination list never explodes. If you are building combination recall, this is the table to learn second.

Two totals here are fully forced, several are nearly forced, and most give you at least one universal digit. That is a lot of value from nine cells.

## The full three-cell table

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

## The forced totals, and the near-forced ones

Only 6 and 24 are truly unique: 6 is always 1,2,3 and 24 is always 7,8,9.

But two more are effectively forced in practice:

- **7** = 1,2,4 — just one step above the minimum
- **23** = 6,8,9 — just one step below the maximum

All four of these appear regularly in published puzzles, and a setter who wants to give you a foothold will usually pick from this group rather than the absolute extremes.

### The universal digit trick

Look at a three-cell 8: the possibilities are 1,2,5 and 1,3,4. The digit 1 is in **both**.

That tells you something specific and useful: a 1 must occupy one of those three cells, and nothing in the run can be 7, 8 or 9. Two pieces of information from one clue, without placing anything.

Now look at a three-cell 9: 1,2,6 · 1,3,5 · 2,3,4. No digit is universal, but no digit above 6 appears at all. That is still a five-digit exclusion across the whole run.

:::tip
For any three-cell total, ask two questions before trying to place anything: which digits appear in **every** combination, and which digits appear in **none**? The answers take a few seconds and often decide a crossing.
:::

## A worked example

Here is a crossing that shows the technique in full.

A white cell sits at the intersection of:

- A **three-cell across run totalling 8** — possibilities 1,2,5 or 1,3,4
- A **three-cell down run totalling 7** — forced 1,2,4

**Step one:** the across run excludes 6, 7, 8 and 9 entirely. Its candidate digits are 1, 2, 3, 4 and 5.

**Step two:** the down run is uniquely 1, 2 and 4.

**Step three:** intersect. The cell must be in {1,2,3,4,5} and in {1,2,4}. It is 1, 2 or 4 — never 3 and never 5.

Now add one more fact. Suppose another cell in the across run already holds a 2. The across run's combinations must contain 2, which rules out 1,3,4 and leaves only 1,2,5. The run is now fully known as a set, and combined with the down run you can usually place all three cells.

That cascade — one clue constraining a second, which resolves a third — is the standard rhythm of a three-cell solve.

## Why three-cell runs are worth learning properly

Four-cell and longer runs have combination counts that climb quickly, which makes them better for eliminations than placements. Three-cell runs sit at the sweet spot: the list is short enough to hold in mind, but long enough that most totals still give you a universal digit or a sharp exclusion.

If you spend your practice time on one table beyond the two-cell basics, make it this one.

## What to take away

Three-cell runs give you two forced totals (6 and 24), two near-forced totals (7 and 23), and a universal digit or strong exclusion on almost everything else. Learn those four totals by heart and get into the habit of asking which digits are universal or impossible.

You can check any total instantly with the [combination helper](/kakuro-combinations), and the [free Kakuro Solver](/kakuro-combinations) labels each step with the combination logic that forced it — which is the fastest way to see these tables working on a real grid.`,

  "four-cell-combinations": `Four-cell runs are where memorising combinations stops paying off and reading exclusions starts doing the work. The counts get high enough that most totals have several possibilities, but the digit ranges are still tight enough to be genuinely useful at a crossing.

Here is the full range from 10 to 30, plus a practical way to work with totals you have not memorised.

## The four-cell table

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

The peak sits at 21 and 22 with twelve combinations each. The extremes have one each. Everything else falls in between.

## The four totals worth knowing

Only four four-cell totals admit a single combination:

- **10** = 1,2,3,4
- **11** = 1,2,3,5
- **29** = 5,7,8,9
- **30** = 6,7,8,9

Notice that 11 is the interesting one here. It is not an extreme in the obvious sense — a four-cell run could total anywhere from 10 to 30 — but because the minimum is 10, adding one is extremely restrictive. That "one above the minimum" pattern is worth internalising: it makes near-extreme totals valuable.

The same applies at the top: 29 is one below the maximum of 30.

## Reading exclusions from a mid-range total

Take a four-cell run totalling 20. Twelve combinations is too many to list while solving, but you can still extract useful facts quickly.

**Lowest possible digit.** The other three cells must sum to at least 1+2+3 = 6, so the lowest digit in the run can be at most 14 — not helpful on its own.

**Highest possible digit.** The other three must sum to at least 6, so a 9 requires the rest to sum to 11, which is easy. No sharp exclusion from the top either.

**What does help** is the crossing. A four-cell 20 cannot contain a 1 alongside a 9 in the *same* cell, but more practically: if one cell of that run is already constrained to {1,2} by its down run, the remaining three cells must sum to 18 or 19 — which is near the maximum for three distinct digits and immediately restricts them.

The technique here is subtraction rather than enumeration. Work out what the remaining cells must total, then check whether that total is even achievable.

### The subtraction check

This is the single most useful habit for long runs, and it works at every length:

1. Add the digits already placed in the run.
2. Subtract from the clue total to get the remainder.
3. Count the empty cells.
4. Check the remainder sits between the minimum and maximum for that many distinct digits.

If it does not, something is wrong — either a placed digit or the clue itself. That check takes five seconds and catches the most common error on long runs.

:::mistake
Trying to hold twelve combinations in your head for a four-cell 20 is a losing strategy. Use subtraction and exclusion instead. If you can compute the remainder and check it against the minimum/maximum range, you do not need the combination list at all.
:::

## A worked example

A four-cell across run prints 11. A two-cell down run crosses its second cell and prints 5.

**Step one:** the across 11 is forced — 1, 2, 3 and 5.

**Step two:** the down 5 is either 1,4 or 2,3.

**Step three:** intersect at the shared cell. Its across candidates are {1,2,3,5} and its down candidates are {1,2,3,4}. The cell is 1, 2 or 3 — the 5 is eliminated.

**Step four:** the across run has a 5 somewhere, and it is not in cell two. It must be in cell one, three or four. If any of those cells is constrained elsewhere to exclude 5, you now know exactly where it sits and the whole run resolves.

That pattern — forced totals channelling a digit into a subset of cells — is the most common way a four-cell run contributes to a solve.

## When four-cell runs help most

They are long enough to span a region and short enough that exclusions still bite. On a 9×9 grid the four-cell runs often form the skeleton: you use them to eliminate across broad areas, then resolve with the short runs that cross them.

That makes the four-cell table less about recall and more about answering one question quickly: *which digits can appear here at all?*

## What to take away

Four-cell runs have four forced totals (10, 11, 29, 30) and a lot of mid-range totals that are better handled by subtraction than memorisation. Learn the four forced entries, then rely on the remainder check for everything else.

The [combination helper](/kakuro-combinations) shows all twelve combinations for a mid-range total in one click when you need to see them, and the [free Kakuro Solver](/kakuro-combinations) will demonstrate the subtraction technique on any grid you enter.`,

  "five-cell-combinations": `Five-cell runs look intimidating and are usually easier to work with than they appear. The trick is to stop thinking about combinations and start thinking about what the remaining cells must add up to.

Here is the full range, why the counts behave the way they do, and the one technique that makes long runs manageable.

## The five-cell table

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

## Why long runs are more constrained than they look

At five cells there are only 21 possible totals, and the count climbs to a peak of thirteen at 26 before falling away again. Compare that to two cells, where there are fifteen totals — and remember that a five-cell run touches five different perpendicular runs at crossings.

That is the key insight. A long run gives you less information per cell, but it *interacts* with more of the grid. Even a weak exclusion at five different crossings compounds into progress.

The other counter-intuitive fact: five-cell runs are often the best place to find exclusions on a busy grid, precisely because their digit range is tightly bounded by the need to use five distinct digits.

## The subtraction technique, in detail

This is the only method you need for runs of five cells and above. Do not enumerate.

**Step one: total what is already placed.** Suppose a five-cell run totalling 22 has three cells filled with 7, 5 and 9. That is 21.

**Step two: find the remainder.** 22 − 21 = 1. The two remaining cells must sum to 1.

**Step three: sanity-check.** Two distinct positive digits cannot sum to 1. The minimum is 1+2 = 3. So something is wrong — and you have caught it in five seconds rather than ten minutes.

Now a realistic version. A five-cell run totalling 30 has cells holding 8 and 6. Remainder is 16 across three empty cells. The maximum for three distinct digits is 9+8+7 = 24 and the minimum is 6, so 16 is comfortably achievable. No contradiction, but you also know the three remaining cells must average 5.3, which rules out the extremes.

### Checking a specific digit

You can test any individual candidate the same way. Suppose you are considering placing a 9 in one of those three cells. Then the other two must sum to 7. That is achievable — 1+6, 2+5 or 3+4 — so 9 stays possible.

Test a 1 instead. Then the other two must sum to 15, which requires 6+9 or 7+8. Also possible. So both extremes survive, but the pairing constraint tells you that a 9 in that cell forces a 6 or 9 partner, which may itself be excluded elsewhere.

:::tip
For any run of five or more cells, never try to list the combinations. Subtract what is placed, check the remainder against the minimum and maximum for the empty cells, then test individual digits by asking what their partners must be.
:::

## A worked example

A five-cell across run prints 34. A three-cell down run crosses its first cell and prints 24.

**Step one:** the down run of three totalling 24 is forced — 7, 8, 9.

**Step two:** the shared cell is 7, 8 or 9.

**Step three:** the across run is 34, near the maximum of 35. It is one of only two five-cell totals with a single combination: 4, 6, 7, 8, 9.

**Step four:** intersect. The shared cell must be in {7,8,9} and in {4,6,7,8,9}. It is 7, 8 or 9 — no further reduction, but the whole across run is now known as a set, which constrains the other four cells sharply.

That is typical of five-cell work: the run itself rarely places a digit, but knowing its digit set lets the crossing short runs do the placing.

## Where five-cell runs sit in a solve

On a well-designed grid they are usually the last thing you resolve, not the first. Their job is to hold the structure together while you work the short runs that cross them.

If a puzzle stalls with nothing but long runs remaining, that is a signal the grid is genuinely hard rather than that you have missed something simple. At that point you need a different technique — a hidden single on a nearly complete run, or a recorded contradiction branch — rather than more scanning of the long runs.

## What to take away

Five-cell runs have two forced totals (15 and 35), two near-forced (16 and 34), and a long middle range that resists enumeration. Use subtraction, check remainders against the min/max range, and treat the run as an exclusion source rather than a placement source.

When you want to see the full combination list for a specific total, the [combination helper](/kakuro-combinations) will show it, and the [free Kakuro Solver](/kakuro-combinations) applies the subtraction technique automatically — you can enter a grid and watch it work.`,

  "unique-sums-in-kakuro": `A unique sum is a clue total with exactly one valid digit set. They are the most valuable objects in Kakuro, because one printed number gives you complete information about an entire run.

Here is how many exist, which ones matter, and how to use them without memorising forty entries.

## How many unique sums are there?

Across runs of two to nine cells there are 39 (length, total) pairs with exactly one combination. They cluster at the extremes of each length, with a handful of valuable near-extremes.

You do not need all 39. You need the extremes, which you can derive, and the near-extremes, which are worth learning.

## The extremes, which you can always derive

For a run of *n* cells, the minimum is 1+2+…+*n* and the maximum is the sum of the *n* largest digits. Those two totals are always unique.

| Cells | Minimum | Maximum |
|-------|---------|---------|
| 2 | 3 | 17 |
| 3 | 6 | 24 |
| 4 | 10 | 30 |
| 5 | 15 | 35 |
| 6 | 21 | 39 |
| 7 | 28 | 42 |
| 8 | 36 | 44 |
| 9 | 45 | 45 |

Deriving these takes a few seconds and requires no memory at all. That is sixteen unique totals you always have available.

## The near-extremes worth learning

The valuable entries are one or two steps in from the extremes, where the total is still unique but does not look like an obvious extreme:

- **Two cells:** 4 = 1,3 · 16 = 7,9
- **Three cells:** 7 = 1,2,4 · 23 = 6,8,9
- **Four cells:** 11 = 1,2,3,5 · 29 = 5,7,8,9
- **Five cells:** 16 = 1,2,3,4,6 · 34 = 4,6,7,8,9

That is eight entries, and they account for a large share of forced deductions in real puzzles because setters favour them.

### The complement symmetry

Every unique sum has a mirror. If total *t* at length *n* is unique, then *10n − t* is also unique, with each digit replaced by ten minus itself.

So once you know a three-cell 7 is 1,2,4, you know a three-cell 23 is 6,8,9 without checking — because 10−1=9, 10−2=8 and 10−4=6.

This halves your memorisation. Learn the low half of each row and derive the high half.

## Almost-unique sums matter too

A total with two combinations is nearly as valuable, because both combinations often share a digit.

Consider a three-cell 8: 1,2,5 or 1,3,4. The digit 1 is in both, so a 1 must appear somewhere, and nothing in the run can be 7, 8 or 9.

The general principle: **the information value of a clue is inversely proportional to its combination count.** A unique sum gives everything. A two-combination sum gives a universal digit or a strong exclusion. A twelve-combination sum gives structure but no digits.

:::tip
When you scan a new grid, work in this order: absolute extremes first (free), then near-extremes (memorised), then any total with only two combinations (universal digit). Only after all three passes should you start candidate work.
:::

## A worked example

A three-cell across run prints 7. A three-cell down run crosses its middle cell and prints 23.

**Step one:** the across 7 is uniquely 1, 2, 4.

**Step two:** the down 23 is uniquely 6, 8, 9.

**Step three:** the shared cell must be in both sets. There is no overlap — {1,2,4} and {6,8,9} share nothing.

Either the grid is contradictory or one total has been misread. Given how common transcription slips are, check the clues first. This is precisely the kind of contradiction a good solver detects before it wastes time searching.

Now the same fragment with a valid pairing: a three-cell across of 7 crossing a three-cell down of 8. The across set is {1,2,4}; the down set is {1,2,5} or {1,3,4}. Intersecting gives {1,2,4} — the shared cell is a 1, 2 or 4, and the 5 and 3 are excluded from it.

### Re-evaluating after every placement

Late in a solve, a run's *effective* combination count shrinks because digits are already placed. A five-cell 25 that began with twelve combinations may have only one remaining once three digits are in.

So the habit is: re-check runs after every placement, not just at the start. A run that was unhelpful two minutes ago may now be unique.

## Why this technique comes first

Unique sums resolve the largest amount of information per unit of effort. A single glance at a clue converts into three, four or five known digits. No other technique has that ratio.

That is why every solving guide, including the [full technique ladder](/kakuro-techniques), puts unique sums at the top of the scan order.

## What to take away

There are 39 unique sums, but you only need to memorise eight near-extremes — the sixteen absolute extremes you can derive on the spot. Learn the complement symmetry to halve the workload, and remember that two-combination totals are nearly as useful.

The [combination helper](/kakuro-combinations) flags every unique total for any run length, and the [free Kakuro Solver](/kakuro-combinations) tags each step so you can see exactly where a unique sum was exploited in a real solve.`,

  "kakuro-hidden-single": `A hidden single is a digit that fits only one cell in its run, even though that cell has several candidates. It is the technique that most often breaks a mid-solve stall, and it is the one beginners skip most often.

Here is the distinction that matters, how to scan for them efficiently, and why they appear where they do.

## The difference between naked and hidden singles

**Naked single:** the cell has exactly one possible digit. You find it by looking at a cell.

**Hidden single:** the cell has several possible digits, but one of them has nowhere else to go in the run. You find it by looking at a run.

Both produce a correct placement. They fail in different situations, which is exactly why you need both in your scan. If you are stuck staring at individual cells, you have probably exhausted the naked singles — switch to thinking run by run.

## A worked example

Take a three-cell across run totalling 9. Its combinations are 1,2,6 · 1,3,5 · 2,3,4. The digits in play are 1, 2, 3, 4, 5 and 6.

Now suppose the down runs at the three cells restrict them like this:

- Cell A: {1, 2}
- Cell B: {1, 3, 5, 6}
- Cell C: {1, 3, 5}

Look for a hidden single. Digit 6 appears in the run's combinations, but only cell B can hold it. So cell B is 6 — even though it had four candidates.

**Step four** is the payoff: with B = 6, cells A and C must hold two of {1, 2, 3, 4, 5}, and their restricted candidate sets now usually resolve.

### The reverse check

Notice what would have happened if cell B's candidates had been {1,3,5} — no 6 anywhere. Then the digit 6 would have no home in the run, which is impossible. That is a contradiction, and it means a placed digit or a transcription is wrong somewhere.

This is a useful bidirectional tool: if a required digit has no possible home, stop and check your work rather than continuing.

## How to scan for them efficiently

Do not check every cell. Check runs, and only nearly complete ones.

1. Pick a run with one or two empty cells.
2. List the digits that still need placing — the run's combination set minus the digits already present.
3. For each remaining digit, count how many empty cells can hold it.
4. A count of 1 is your hidden single.

On a run with two empty cells and three digits outstanding, the arithmetic does most of the work. One of those three digits cannot be placed at all, which means either a misread clue or a candidate error somewhere else.

:::tip
Hidden singles live in runs that are almost finished. Do not scan the whole grid — go straight to runs with one or two empty cells, and check those first. Ten seconds per run, and you will usually find one.
:::

## Where hidden singles appear

They are most productive in three situations:

- **Nearly complete runs.** A run with two cells left and three digits unplaced is a prime hiding spot.
- **Short runs near their constrained limit.** A three-cell 7 crossing a two-cell 16 often produces one.
- **Late in a solve.** As candidate sets narrow, hidden singles become more common than naked ones.

That describes the middle of almost every medium puzzle. It is also the stage where solvers who only know naked singles start adding pencil marks everywhere and lose track of what they have eliminated.

## The common mistake

The one that catches most people: confusing "the only digit that fits this cell" with "the only cell that fits this digit."

The first is a naked single. The second is a hidden single. They look similar in a solved log and are found by completely different scans.

:::mistake
Staring harder at a cell will never reveal a hidden single. If a cell has three candidates and none of them seem right, the information you need is not in that cell — it is in the run. Look at where each digit can go across the whole run.
:::

## What to take away

Hidden singles are the technique that keeps a medium puzzle moving when naked singles run out. Find them by scanning nearly-complete runs rather than individual cells, and use the reverse check — a required digit with no home means an error — as a validation tool.

The [technique ladder](/kakuro-techniques) shows where hidden singles sit in the full order of operations, and the [free Kakuro Solver](/kakuro-combinations) labels every step by technique, so you can compare your own scan against a worked solve. The [combination helper](/kakuro-combinations) is useful here too, since knowing a run's full digit set is what makes the scan possible.`,

  "kakuro-naked-single": `The naked single is the simplest placement technique in Kakuro and, on easy grids, the only one you need for most of the solve. It is also the technique that teaches you how crossing runs interact.

Here is what it is, how it arises, and how to avoid the traps that come with it.

## What a naked single is

A white cell has two constraints: it must be consistent with its across run and with its down run. If exactly one digit satisfies both, that digit goes there.

The cell is "naked" in the sense that its content is fully determined by elimination. You are not reasoning about where a digit must go — you are only asking what can possibly be here.

## A worked example

Suppose a cell sits at the crossing of:

- A **two-cell across run totalling 8** — combinations 1,7 · 2,6 · 3,5, so candidate digits are 1, 2, 3, 5, 6, 7
- A **two-cell down run totalling 5** — combinations 1,4 · 2,3, so candidate digits are 1, 2, 3, 4

Intersect: {1, 2, 3}. Not a naked single yet.

Now place a digit elsewhere. Suppose the across run's other cell gets a 7. The across run must now be 1,7, so the candidate set for our cell collapses to {1}. Intersect with {1,2,3} and the cell is 1.

A naked single was created by a single placement elsewhere on the grid. That is the characteristic pattern — naked singles are almost always a *consequence* of an earlier move, not an independent find.

### Where they cluster

They appear most often:

- Near the edges of the white region, where boundary runs are shortened by the grid edge
- At crossings between a short run and a heavily constrained long run
- Immediately after a unique-combination placement, in the two runs that cross it

If you are looking for naked singles, look next to your most recent placement first.

## Tracking candidates without going mad

On paper, most solvers write small candidate digits in cell corners. That works, but on large grids it becomes clutter and slows you down.

A faster approach for small grids: hold only the constrained cells in mind and recompute when needed. Ask "what does this run still need, and what can this specific cell take?" rather than maintaining a full candidate grid.

On larger grids — 11×11 and up — pencil marks are worth the space. The trade-off is genuine, so pick one approach and be consistent. Mixing the two is where errors come from.

## The validation habit that saves solves

Before placing a naked single, check the digit against the other cells in both crossing runs. A candidate set that includes a digit already present means one of your earlier placements is wrong, or your tracking is.

:::mistake
The most common cascade failure in Kakuro is a duplicated digit placed twenty minutes earlier. The resulting contradiction usually shows up far from where the error was introduced, which makes it very hard to trace. Checking every placement takes one second and prevents almost all of these.
:::

This is why a solver that validates continuously is genuinely useful for learning: it catches the error at the moment it happens, not at the point where the whole grid has collapsed.

## When naked singles run out

They stop appearing once every remaining cell has two or more candidates. At that point you need hidden singles or intersection logic — see the [full technique ladder](/kakuro-techniques) for the order to apply them in.

Naked singles alone solve many published easy puzzles completely. If a puzzle claims to be easy and naked singles stall, check for a transcription error in the clue totals before assuming you have missed something.

:::tip
On an easy grid, do not bother writing candidates at all. Scan for cells where one crossing run is nearly full, compute both runs' remaining digits in your head, and intersect. Naked singles appear fastest this way.
:::

## What to take away

Naked singles are crossings where only one digit survives both constraints. They usually appear as a consequence of a nearby placement, they cluster near the grid edge and next to your last move, and they are the backbone of easy-grid solving.

The [free Kakuro Solver](/kakuro-combinations) shows every naked single as an explicitly labelled step, and the [combination helper](/kakuro-combinations) tells you which digits a run can contain — the two pieces of information you need to spot one yourself.`,

  "unique-combination-technique": `When a run's total admits exactly one digit set, every cell in that run is constrained at once. This is the most efficient deduction in Kakuro, and chaining them is the core skill of easy-to-medium solving.

Here is the mechanics, why it is more than "free cells", and how to chain them.

## The mechanics

A unique combination is a (length, total) pair with exactly one valid digit set. A three-cell 7 must be 1, 2 and 4 — there is no other way to pick three distinct digits from 1 to 9 summing to 7.

The consequence is immediate: all three cells now exclude 3, 5, 6, 7, 8 and 9. If any of those cells crosses another run, that run's candidates shrink correspondingly.

## Why it is more than placing digits

The naïve reading is that a unique combination gives you digits to place. That is true only if the run's cells are otherwise unconstrained; usually you do not know which digit goes in which cell.

The real value is the **exclusion**. A unique combination removes six or seven digits from every cell in the run simultaneously. That is a large amount of information applied in one step, and it is what makes crossings collapse.

### A worked example

Consider a four-cell across run totalling 11. Unique: 1, 2, 3, 5.

Now suppose cell two is also in a three-cell down run totalling 6, which is uniquely 1, 2, 3.

- Cell two's across candidates: {1, 2, 3, 5}
- Cell two's down candidates: {1, 2, 3}
- Intersection: {1, 2, 3}

Not placed — but look at what happened. The digit 5 is now confined to cells one, three and four only. If any of those is constrained elsewhere to exclude 5, the other two must carry it, and the run usually resolves.

That is the typical shape: a unique combination does not finish the run, it channels each digit into a subset of cells.

## How chaining unique combinations works

The key habit is to re-scan after every placement. A unique combination resolved in one corner often creates a new unique elsewhere, because placed digits eliminate combinations from neighbouring runs.

A practical rule: **after any placement, re-check the two runs crossing that cell, then their neighbours.** A cascade usually resolves within two steps of the original placement.

:::tip
Treat a unique combination as a "seed". Place what you can, then immediately look at every cell that just became more constrained — not at the next clue in reading order. Cascades are local.
:::

## The unique combinations worth knowing

The absolute extremes you can derive: minimum and maximum for each length. The valuable near-extremes:

- Two cells: 4 (1,3) and 16 (7,9)
- Three cells: 7 (1,2,4) and 23 (6,8,9)
- Four cells: 11 (1,2,3,5) and 29 (5,7,8,9)
- Five cells: 16 (1,2,3,4,6) and 34 (4,6,7,8,9)

See the [full combination reference](/kakuro-combinations) for the complete list of 39 unique pairs.

## The mistake to avoid

Do not treat a two-combination total as if it were unique. A three-cell 8 is 1,2,5 or 1,3,4 — two combinations, and the digits 2, 3, 4, 5 are not each forced anywhere. Only digit 1 is universal.

:::mistake
Confusing "few combinations" with "one combination" leads to placements that violate a run, and a single bad placement can take twenty minutes to untangle. If a total has two combinations, the only safe deduction is the shared digit and the exclusion set — nothing more.
:::

## Where this sits in the ladder

Unique combinations are level one — always scan for them first, before any candidate work. They resolve the largest amount of information per unit of effort, which is why every guide puts them at the top.

The [techniques guide](/kakuro-techniques) explains the full ordering, from unique combinations through hidden singles and intersection to contradiction chains.

## What to take away

A unique combination converts one printed clue into a complete digit set for the whole run. The value is usually in the exclusions it creates rather than the digits it places, and the skill is in chaining: place, then immediately re-examine the neighbouring runs.

Learn the eight near-extreme unique totals, derive the sixteen absolute extremes, and never confuse a two-combination total with a unique one.

The [free Kakuro Solver](/kakuro-combinations) labels each unique-combination deduction as it happens, and the [combination helper](/kakuro-combinations) shows you exactly which totals are unique for any run length.`,

  "kakuro-intersection-technique": `Every white cell sits at the crossing of two runs. Intersecting their candidate sets is the single most productive operation in Kakuro, and it is what separates comfortable solvers from struggling ones.

Here is the operation, why it works so well, and how to prioritise which crossings to check.

## The operation

For a cell in both an across run and a down run:

1. Determine the set of digits that could appear anywhere in the across run.
2. Do the same for the down run.
3. The cell's candidates are the intersection.

If the intersection has one digit, place it. If it has two, you have eliminated everything else — which is often worth as much.

## Why it is so effective

The two runs are independent constraints. Independent constraints intersect multiplicatively: two runs with six candidates each do not give twelve possibilities, they give the overlap, which is frequently two or three.

That is why short crossings are so powerful. A two-cell run (four to six candidate digits) crossing a three-cell run (four to eight) typically overlaps in three or four digits. Two short runs crossing can overlap in one.

## A worked example, including a failure

A cell crosses:

- **Across:** four cells totalling 30. Unique: 6, 7, 8, 9.
- **Down:** three cells totalling 7. Unique: 1, 2, 4.

Intersection: empty.

That is not a hard cell — that is a contradiction. The grid as entered cannot be solved. This is exactly the kind of error a validating solver catches before searching, and it is why checking your clue entry matters more than checking your digits.

Now a valid version:

- **Across:** four cells totalling 11. Unique: 1, 2, 3, 5.
- **Down:** two cells totalling 5. Either 1,4 or 2,3, so candidates 1, 2, 3, 4.
- **Intersection:** {1, 2, 3}. The cell cannot be 4 or 5.

That is two digits eliminated in one step. Add a second fact — say the down run's other cell is already 1 — and the down run must be 1,4, so its candidates become {1,4}. Intersect with {1,2,3,5} and the cell is 1. Placed.

### The order that matters

Apply exclusions first, then intersect. Doing it the other way wastes effort because you are intersecting with sets that are about to get smaller anyway.

:::tip
Intersect in priority order: pick crossings where at least one run is unique first, then where one run has only two combinations, then everything else. Skip long-long crossings until late — they rarely pay off early.
:::

## How to scan without computing everything

You should not attempt the intersection for all 81 cells. Instead, work from the runs you already understand.

If you have just recognised that a run is uniquely 1,2,4, look at every cell in that run and ask what its perpendicular run allows. Three cells, three quick intersections, and often one places.

That is much faster than scanning cells in reading order, because you start from a run you have already characterised.

## When intersection gives you nothing

If the intersection is empty, either the grid is contradictory or your transcription is wrong. Check the clue totals involved before assuming a hard puzzle.

If the intersection is everything — no reduction at all — both runs are unconstrained and you should move elsewhere. That usually means the region needs information from a different part of the grid.

:::mistake
Sitting on an unproductive crossing and trying harder is the most common time sink in Kakuro. If two long runs intersect with no reduction, that cell will not resolve until something changes elsewhere. Move on and come back.
:::

## The broader lesson

Kakuro is not really about digits. It is about constraint intersection. The clue totals are a compact way of encoding constraint sets, and a solve is a sequence of intersections that narrow until everything is determined.

Once that framing clicks, the technique ladder stops feeling arbitrary — every technique is a way of making the candidate sets smaller so intersections can do their work.

## What to take away

Intersection is the highest-yield technique in Kakuro. Compute candidate sets from both runs, intersect them, and prioritise crossings where at least one run is short or near-extreme.

The [techniques guide](/kakuro-techniques) shows where intersection sits in the full ladder, the [combination helper](/kakuro-combinations) gives you the candidate sets for any run instantly, and the [free Kakuro Solver](/kakuro-combinations) will show you intersections being applied step by step on your own grid.`,

  "kakuro-contradiction-chains": `Every Kakuro is solvable by pure deduction, but not always with techniques you can hold in your head at once. A contradiction chain is the principled fallback: assume a candidate, propagate, and eliminate it if it breaks the rules.

Here is why this is not guessing, how to do it cleanly, and when it is justified.

## Why this is not guessing

Guessing means writing a digit and hoping. A contradiction chain means selecting a candidate specifically to test it, propagating its consequences with your normal techniques, and recording the branch so it can be undone cleanly.

The output of a contradiction chain is an **elimination**, not a placement. You learn that a digit cannot be somewhere, which is knowledge. If you ever find yourself with a digit written on the grid and no record of why it is there, you are guessing, not chaining.

## The disciplined method

1. **Pick the most constrained cell.** Fewest candidates, not first one you notice.
2. **Write down the assumption** — the cell and the digit — somewhere you can see it.
3. **Propagate using normal techniques**: unique combinations, naked singles, hidden singles, intersections.
4. **Stop at the first contradiction**: a run summing wrong, a digit repeated, a required digit with no home.
5. **Eliminate the assumption** and undo everything it forced.
6. **If the cell had only two candidates, the other one is placed.** A contradiction on one branch proves the other.

Step 6 is where most of the value comes from. Two-candidate cells are cheap to test and conclusive when one branch fails.

## A worked example

Consider a cell with candidates {3, 7}. Assume 3.

That placement reduces the across run's combinations. Suppose the run is three cells totalling 17. Its combinations include 3,5,9 and 3,6,8 and 4,6,7. With a 3 placed, only the first two survive.

Now the down run requires a 7 in this cell — say the down run is two cells totalling 16, which must be 7,9. Intersect {3} with {7,9} and you get nothing.

Contradiction. Therefore the cell is not 3. It is 7.

One assumption, one propagation step, one elimination. That is a well-run chain.

### When propagation is deep

A chain that forces ten placements before breaking is expensive to undo and easy to lose track of. In that situation, look for a different entry point: a cell with two candidates and two heavily constrained crossing runs propagates fast and fails fast.

:::tip
Prefer two-candidate cells. A branch on a two-candidate cell either places a digit (if it fails) or resolves the region (if it succeeds). Branches on cells with four candidates rarely pay for themselves.
:::

## Keeping the branch clean

The failure mode is losing track. If you propagate ten placements and forget which were forced versus assumed, you cannot undo safely, and the next twenty minutes are compromised.

Three habits that work:

- **Write the assumption with a step number** in the margin, so you can find it again.
- **Mark assumed placements differently** from forced ones — a circle versus a plain digit.
- **Propagate only far enough** to find a contradiction or a confirmation. Stop early.

Digital tools make undo trivial, but the discipline still matters: if you do not know *why* a digit is on the grid, you do not know whether to keep it.

## When to use it — and when not to

Only after levels one through five of the [technique ladder](/kakuro-techniques) stall. On well-formed easy and medium puzzles this should be rare to never.

:::mistake
Reaching for a contradiction chain before sweeping for hidden singles is the most common advanced-technique error. A hidden single you overlooked takes five seconds to find and a chain can take five minutes. Always complete a full-grid sweep first.
:::

That means: naked singles, then hidden singles, then intersections, across the *whole* grid. If all three produce nothing, a chain is justified.

## Where chains help most

They are strongest at the end of a solve, where most cells are filled and propagation is fast, and at the start of a genuinely hard puzzle, where a two-candidate cell can split the puzzle decisively.

They are weakest in the middle, when propagation is deep and the branch is expensive to unwind.

A good solver also labels its steps honestly. If a step required a branch, say so — that is information a learner needs, not a detail to hide.

## What to take away

A contradiction chain is disciplined trial, not guessing: assume, propagate, eliminate, undo. The output is knowledge about what *cannot* be true, which is just as valid as a placement.

Prefer two-candidate cells, record every assumption, and only start a chain after a complete sweep for the cheaper techniques.

The [techniques guide](/kakuro-techniques) shows exactly where chains sit in the ladder, and the [free Kakuro Solver](/kakuro-combinations) labels any step that required a branch — so you can see how rarely a well-formed puzzle actually needs one. The [combination helper](/kakuro-combinations) helps you characterise the runs a branch will touch before you commit to it.`,
};
