export const howToSolveKakuro = `Kakuro looks like a crossword that swallowed an arithmetic workbook. It is neither. Once you understand two constraints — every run adds to its printed clue, and no digit repeats inside a run — the puzzle becomes a sequence of small, reliable deductions. This guide walks the whole path: notation, first moves, the technique ladder, and how to recover when you get stuck.

## How to solve Kakuro in five steps

1. **Read every printed clue as a total.** Each clue belongs to one run, not to a single cell.
2. **Turn each clue into its possible digit sets.** Use the [combination tables](/kakuro-combinations) until the common totals become familiar.
3. **Place forced digits first.** Minimum, maximum and near-extreme totals usually leave one set only.
4. **Intersect across and down at each crossing.** A cell must satisfy both of its runs at once.
5. **Check every run before trusting the grid.** Sums must match and no digit may repeat.

## What a Kakuro grid actually contains

A Kakuro grid has three kinds of information:

- **White cells** hold a single digit from 1 to 9. These are the cells you fill.
- **Black clue cells** print one or two totals. The number in the upper-right corner belongs to the run going right. The number in the lower-left corner belongs to the run going down.
- **Runs** are the horizontal or vertical stretches of white cells between black cells. Every run has exactly one clue total and a fixed length.

A cell that sits in both an across run and a down run is the interesting case. It must satisfy both clues simultaneously, and that overlap is where nearly all of Kakuro's power comes from.

## The two rules that do all the work

**Rule one: a run sums to its clue.** If a horizontal run of three cells prints 12, those three digits must add to exactly 12.

**Rule two: digits never repeat within a run.** A run of three cells cannot be 4-4-4, even though that sums to 12. It must be three different digits from 1 to 9.

The second rule is what makes Kakuro solvable without guessing. It also imposes a hard length limit: a run can never be longer than nine cells, because there are only nine distinct digits available. It imposes sum limits too. A run of *n* cells can never total less than 1+2+…+*n*, and never more than the sum of the *n* largest digits. A two-cell run therefore ranges from 3 to 17; a three-cell run from 6 to 24.

## Why combinations are the real language of Kakuro

Before you place a single digit, you can ask a question with a precise answer: given a run of three cells totalling 7, which digit sets are possible?

Only one: 1, 2 and 4.

That is a complete deduction without looking at the rest of the grid. A three-cell 7 cannot be 1-2-3 (too small), cannot contain a 5 (too large), and cannot use a repeated digit. The cell is not just *constrained*; its content is known as a set.

This is the difference between Kakuro and Sudoku. In Sudoku, early moves are almost always positional — you eliminate candidates until one cell has a single option. In Kakuro, the clue itself frequently hands you the entire digit set at once. Learning to read clues as sets rather than individual numbers is the single biggest step from beginner to competent.

Our [combination reference](/kakuro-combinations) lists every run length from 2 to 9 cells, with all valid digit sets, the count for each total, and which digits appear in every combination. Keep it open while you learn.

## The order of techniques

Kakuro rewards a consistent scan order. Apply these in sequence, and restart from the top whenever you place a digit.

### 1. Unique combinations

Scan the printed clues for totals with only one valid digit set. These force digits immediately.

For two cells: 3 is (1,2) and 17 is (8,9). For three cells: 6 is (1,2,3) and 24 is (7,8,9). For four cells: 10 is (1,2,3,4) and 30 is (6,7,8,9).

The extremes are easy to memorise. The valuable ones are the near-extremes: a three-cell 7 has exactly one combination (1,2,4), and a three-cell 23 has exactly one (6,8,9). These appear constantly in real puzzles.

### 2. Always-included digits

Some totals have several combinations, but one digit appears in all of them. A two-cell 4 can only be 1+3, so both digits are forced — the same as a unique combination. But consider a three-cell 8: the combinations are (1,2,5) and (1,3,4). The digit 1 appears in both. Every cell in that run may now exclude 2 through 9 as far as this run is concerned, and one of the three cells must eventually be 1.

Always-included digits are powerful in the middle of a solve, where you are eliminating rather than placing.

### 3. Naked singles

A cell whose two crossing runs each leave only one surviving option is a naked single. Place it and continue.

### 4. Hidden singles

A cell may have three candidate digits, but if one of those digits fits no other cell in the run, it must go here. This is the same idea as a Sudoku hidden single, applied to runs rather than rows.

### 5. Intersection

Take a cell and intersect the digit set of its across run with the digit set of its down run. Often the intersection is a single digit. This is the highest-yield technique on medium grids and the one most beginners under-use, because it requires holding two clue sets in mind at once.

### 6. Contradiction chains

When nothing else applies, pick the most constrained cell, assume a digit, and propagate. If the assumption breaks a rule, eliminate that digit. This is deduction, not guessing, provided you record the branch so you can undo it cleanly. Our [techniques guide](/kakuro-techniques) covers the disciplined version.

## A verified 2×2 worked example

A complete 2×2 white block with across clues 3 and 7, and down clues 4 and 6, has exactly one filling. The top row is 1 and 2; the bottom row is 3 and 4.

| Across clue | Left cell | Right cell |
|---|---|---|
| 3 | 1 | 2 |
| 7 | 3 | 4 |

Top across 3 must be {1,2}. Left down 4 must be {1,3}, so the top-left cell can only be 1. The rest follows: top-right 2, bottom-left 3, bottom-right 4.

Row two sums to 7, column two sums to 6, and no run repeats a digit. An exhaustive count finds exactly one solution, so the example is a genuine deduction rather than a guess.

Try the same layout in the [free Kakuro Solver](/) and read the step log. The same three checks apply to every grid: sums match, no repeats, every cell filled.

## When you get stuck

Stuck usually means one of four things:

- **You placed a digit that violates a run.** Check every run containing your most recent placement for duplicates before going further.
- **You are working in the wrong region.** Abandon a stalled area and solve elsewhere. New digits elsewhere reduce candidates back here.
- **You missed an always-included digit.** Re-read the long runs; they often hide forced digits that short runs do not.
- **You are treating a candidate as a placement.** A digit being *possible* is not a digit being *required*. Only unique combinations, single candidates, and hidden singles justify writing.

## Checking your work

Before trusting a solve, verify three things: every run sums to its clue, no digit repeats inside any run, and every white cell is filled. Any solver that does not show you these checks is asking you to trust it blindly.

The Kakuro Solver does all three, and shows each deduction with the run and clue that produced it — which is the point. A solved grid teaches you nothing. A sequence of deductions you can follow teaches you the puzzle.`;
