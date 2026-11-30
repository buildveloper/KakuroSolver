export const kakuroCombinations = `Most Kakuro pages tell you to "learn the combinations." Very few show you the actual table, and fewer still explain which entries matter. This page gives you the full reference for runs of two to nine cells, plus the reasoning that lets you use it while solving rather than copying it blindly.

The [interactive combination tool](/kakuro-combinations) shows every set for any length and total, with live filtering. This article is the explainer behind it.

## The arithmetic behind the table

For a run of *n* cells, the minimum total is the sum of the *n* smallest digits, and the maximum is the sum of the *n* largest.

| Cells | Minimum | Maximum | Valid totals |
|-------|---------|---------|--------------|
| 2 | 3 (1+2) | 17 (8+9) | 15 |
| 3 | 6 (1+2+3) | 24 (7+8+9) | 19 |
| 4 | 10 (1+2+3+4) | 30 (6+7+8+9) | 21 |
| 5 | 15 | 35 | 21 |
| 6 | 21 | 39 | 19 |
| 7 | 28 | 42 | 15 |
| 8 | 36 | 44 | 9 |
| 9 | 45 | 45 | 1 |

Two things are worth noticing. First, the number of valid totals peaks at four and five cells and then falls away sharply — by eight cells there are only nine possible sums, so long runs are far more constrained than they appear. Second, a nine-cell run has exactly one possibility: every digit from 1 to 9.

## The extremes: always unique

For every run length, the minimum and maximum totals admit exactly one digit set:

- **2 cells:** 3 = (1,2) · 17 = (8,9)
- **3 cells:** 6 = (1,2,3) · 24 = (7,8,9)
- **4 cells:** 10 = (1,2,3,4) · 30 = (6,7,8,9)
- **5 cells:** 15 = (1,2,3,4,5) · 35 = (5,6,7,8,9)
- **6 cells:** 21 = (1…6) · 39 = (4…9)
- **7 cells:** 28 = (1…7) · 42 = (3…9)
- **8 cells:** 36 = (1…8) · 44 = (2…9)
- **9 cells:** 45 = all nine digits

These are the entries to memorise first, because they require no recall at all — you can derive them in a second from the minimum and maximum formulas.

## The near-extremes: the entries that matter most

Real puzzles rarely use the absolute extremes, because puzzle setters know solvers check them first. The valuable entries sit one or two steps in, where the total still admits exactly one combination but does not look like an obvious extreme.

| Cells | Total | Only combination |
|-------|-------|------------------|
| 2 | 4 | 1, 3 |
| 2 | 16 | 7, 9 |
| 3 | 7 | 1, 2, 4 |
| 3 | 8 | 1, 2, 5 · 1, 3, 4 (two — not unique) |
| 3 | 23 | 6, 8, 9 |
| 3 | 22 | 5, 8, 9 · 6, 7, 9 (two) |
| 4 | 11 | 1, 2, 3, 5 |
| 4 | 29 | 5, 7, 8, 9 |
| 5 | 16 | 1, 2, 3, 4, 6 |
| 5 | 34 | 4, 6, 7, 8, 9 |

Notice the pattern: the further from the extreme you go, the more combinations exist, and the pattern is symmetric. A total *t* for length *n* has the same number of combinations as the total *10n − t* with each digit replaced by its ten's complement.

That symmetry is a genuine shortcut. You only need to learn the lower half of each row; the upper half mirrors it.

## Always-included digits

A digit that appears in every combination for a length and total is forced to appear somewhere in the run. Classic cases:

- **2 cells, 4:** only (1,3), so both 1 and 3 are forced.
- **3 cells, 8:** (1,2,5) and (1,3,4) — the digit 1 is in both.
- **3 cells, 9:** (1,2,6), (1,3,5), (2,3,4) — no digit is universal.

Always-included digits are useful because they let you eliminate candidates from other cells without placing anything. If a three-cell 8 must contain a 1, then any cell in that run cannot be 7, 8 or 9.

## Digits excluded entirely

The mirror image: some digits cannot appear at all for a given total. A two-cell 3 excludes every digit from 3 upward. A three-cell 7 excludes 5 through 9. Excluded digits are often more useful than included ones, because they immediately reduce a crossing run's candidates.

## Using the table while solving

The workflow that works:

1. **Scan for unique totals first.** Any clue matching a unique entry is a free deduction.
2. **For everything else, check exclusions.** Which digits are impossible here? Eliminate those from every cell in the run.
3. **Intersect at crossings.** A cell's true candidate set is the intersection of its across possibilities and its down possibilities. With two exclusion sets, this often collapses to one or two digits.
4. **Re-scan after every placement.** One forced digit can make a neighbouring run unique.

The mistake beginners make is trying to hold the whole table in memory. You do not need to. You need the extremes, the not-quite-extremes for two and three cells, and the habit of asking "which digits are excluded here?"

## A note on long runs

Five-cell and longer runs look intimidating but are usually the easiest place to find exclusions, precisely because their valid totals cluster. An eight-cell run has only nine possible totals, so the digits are tightly constrained even though the combination count looks large at first glance.

When a puzzle stalls, look at the longest run rather than the shortest. That is counter-intuitive, and it is correct more often than not.

## Where to go next

The [interactive table](/kakuro-combinations) lets you filter by length and total and see the counts directly. If you want the technique side rather than the reference, the [techniques guide](/kakuro-techniques) explains where each table entry fits into an actual solve, and the [solver](/kakuro-combinations) will show you live combination analysis for any grid you enter.`;
