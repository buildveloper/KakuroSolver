export const kakuroRules = `**Kakuro is a grid puzzle: every run of white cells must add up to its printed clue, and no digit may repeat within a run.** Fill white cells with 1–9; black cells hold the totals.

Kakuro has a rule set small enough to state in four lines and rich enough to support genuine difficulty. This page states the rules precisely, then defines the vocabulary every other guide assumes.

## The four rules

1. **Fill every white cell with a single digit from 1 to 9.**
2. **Each horizontal run of white cells adds up to the total printed in the black cell immediately to its left.**
3. **Each vertical run of white cells adds up to the total printed in the black cell immediately above it.**
4. **No digit may appear more than once in the same run** — horizontally or vertically. The two directions are independent: the same digit may repeat within a column and row crossing as long as it is in different runs.

That is the entire rule set. Everything else in Kakuro strategy is a consequence.

## Vocabulary

**Clue cell.** A black cell containing one or two numbers. The upper-right number belongs to the across run to its right; the lower-left number belongs to the down run beneath it. A clue cell may have only one number if only one run starts there.

**Run.** A maximal horizontal or vertical sequence of white cells bounded by black cells or the grid edge. "Maximal" matters: a run is not any two cells in a row, it is the whole connected stretch.

**Crossing.** A white cell that belongs to both an across run and a down run. Most interior cells are crossings; a cell on the edge of a white region may belong to only one run.

**Candidate.** A digit that could legally occupy a particular cell, given both crossing runs.

**Combination.** A digit set that satisfies a run's length and total. Combinations are sets, not sequences: (1,2,4) and (4,2,1) are the same combination.

## Consequence: the length limit

Because digits cannot repeat, a run can contain at most nine cells. This is a rule of the puzzle type, not a convention. If you see a run of ten white cells, either the grid is malformed or you have misread a boundary.

## Consequence: sum limits

A run of *n* cells has a minimum total of 1+2+…+*n* and a maximum of the *n* largest digits. So:

- Two cells: 3 to 17
- Three cells: 6 to 24
- Four cells: 10 to 30
- Five cells: 15 to 35

A two-cell clue of 2 or 18 is impossible. Solvers should reject such a grid rather than search it — the arithmetic alone rules it out.

## Consequence: clue cells can carry two totals

A black cell with a run going right and a run going down prints both numbers. The upper-right is across; the lower-left is down. This convention is universal in published puzzles, and getting it backwards is the most common beginner error when transcribing a grid.

## What is not a rule

Some conventions are widespread but not part of the rules:

- **Grids do not need to be square.** Rectangular grids are legal and common.
- **There is no requirement that all nine digits appear somewhere in the puzzle.** A 5×5 grid has far fewer than nine cells in most runs and will often omit several digits entirely.
- **Clues are not necessarily unique in a row or column.** Two different runs may share the same total.

## Checking a grid

Three checks catch nearly every error:

1. Every run sums to its printed clue.
2. No digit repeats within any run.
3. Every white cell is filled.

The Kakuro Solver runs all three automatically and reports the specific run that fails, which makes it useful for checking a hand transcription before you spend time solving a grid that cannot work.

## Boundary conditions in practice

Two situations confuse beginners more than the rules themselves.

**Cells at the edge of the white region.** A cell might belong to an across run but not a down run, if the cell above it is black with no down total. Such cells have only one constraint, which makes them easier, not harder — but they are easy to overlook.

**Clue cells with one total only.** A black cell in the middle of a white region usually has two totals. A black cell on the boundary often has one. Neither is an error; the number of totals simply reflects how many runs start there.

Once the rules are second nature, the interesting work begins: recognising which totals force which digits. The [combinations reference](/kakuro-combinations) is the natural next stop, and the [how-to-solve guide](/how-to-solve-kakuro) puts the whole method in order.

## Worked rule check

Consider a three-cell across run totalling 7 crossed by a two-cell down run totalling 3, sharing the middle cell.

Rule one says the across run sums to 7. Rule two says its three digits are distinct. Together those force the set {1, 2, 4} — no other three distinct digits from 1 to 9 sum to 7. This is not a strategy; it is arithmetic following directly from the rule set.

Rule three says the down run sums to 3, and rule two says its two digits are distinct, forcing {1, 2}.

Rule four is what makes the crossing meaningful: the middle cell belongs to both runs, so its digit must appear in {1, 2, 4} and in {1, 2}. The digit 4 is therefore impossible in the middle cell.

Every deduction in Kakuro has this shape. The rules do not merely permit reasoning; they generate it mechanically.

## Why the no-repeat rule is load-bearing

Without the distinctness requirement, Kakuro would be almost unplayable. A three-cell run summing to 7 could then be 2-2-3 or 1-1-5 or 1-3-3, and the combination tables that make the puzzle tractable would explode in size.

Distinctness is also what bounds run length. With repeats allowed, an eight-cell run could total 8 or 72. Without repeats, the range is narrow and derivable — which is precisely why a solver can reject an invalid grid before searching.

If you take one thing from this page, take this: the no-repeat rule is not a stylistic preference. It is the constraint that makes the whole puzzle type work.

## Common misreadings of the grid

Three mistakes account for most transcription errors:

**Confusing the two totals in a clue cell.** The upper-right number is the across total; the lower-left is the down total. When a grid is small, the two numbers sit close together and are easy to swap. If a puzzle seems impossible, check this before anything else.

**Treating a run as ending at a cell rather than at a black cell.** Runs are maximal: they continue until a black cell or the grid edge. A row of six white cells is one run, not two runs of three.

**Assuming a cell belongs to both directions.** A cell on the edge of the white region may have only one constraint. Look at whether the adjacent clue cell actually prints a total in the relevant direction.`;
