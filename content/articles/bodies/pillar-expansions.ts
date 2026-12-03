/**
 * Closing sections for the five pillar articles. Each adds a distinct worked
 * example plus the callout pair the house standard requires.
 */
export const pillarExpansions: Record<string, string> = {
  "how-to-solve-kakuro": `
## What to do when it does not resolve that cleanly

Real grids at 9×9 do not hand you four forced clues in a row. The method survives, but the rhythm changes.

You will place one or two digits from forced totals, then need to work a crossing, then place another, then sweep again. The technique order stays the same; the number of dedicated sweeps goes up.

:::tip
Keep a running count of how many clues you have identified as forced but not yet placed. Any time that count is above zero, you have work to do that requires no new reasoning. Clear it before scanning again.
:::

:::mistake
Solving a small illustrative puzzle and concluding you understand Kakuro. The 4×4 example above is deliberately degenerate — every clue is forced. A real 9×9 will have runs with eight or ten combinations, and the skill you actually need is working with those, not with the trivial ones.
:::`,

  "kakuro-combinations": `
## How to build combination recall without memorising tables

Most people try to learn the tables by reading them. That does not work, because recall is built by retrieval, not by exposure.

Here is the method that does work, and it takes about two weeks of short daily practice.

### Day one to three: the four forced two-cell totals

Learn 3 = 1,2 · 4 = 1,3 · 16 = 7,9 · 17 = 8,9.

Do not memorise anything else. Solve three easy grids a day and, every time you see one of these, say the pair out loud before placing it. Volume of retrieval, not breadth of coverage.

### Day four to seven: the four near-forced three-cell totals

Add 6 = 1,2,3 · 7 = 1,2,4 · 23 = 6,8,9 · 24 = 7,8,9.

Same method: solve grids, and when you meet one, state the digits before using them. By day seven these eight totals should arrive without effort.

### Day eight to fourteen: four-cell and five-cell extremes

Add 10 = 1,2,3,4 · 11 = 1,2,3,5 · 29 = 5,7,8,9 · 30 = 6,7,8,9 · 15 = 1,2,3,4,5 · 16 = 1,2,3,4,6 · 34 · 35.

That is sixteen totals covering every run length, which is enough to solve most published puzzles without ever stopping to compute.

### What you should not memorise

The middle of any row. A four-cell 20 with twelve combinations, or a five-cell 26 with thirteen, will never be recallable and does not need to be. Those totals are handled by subtraction and exclusion, not by memory.

:::tip
Test your recall the way you will use it: look at a clue on a real grid and try to state its digit set before doing anything else. If you can do that for sixteen totals without hesitation, you have the arithmetic vocabulary the rest of Kakuro depends on. The Kakuro Solver combination panel answers the same question for any run you select.
:::

:::mistake
Learning the tables in ascending numeric order. You will end up knowing 12, 13 and 14 — the least useful entries — because they sit in the middle where your eye lands. Learn by usefulness: extremes first, then near-extremes, and ignore the middle entirely until the ends are automatic.
:::`,

  "kakuro-techniques": `
## How to know which technique you missed

When you get stuck, the useful question is not "what should I do next?" but "what did I fail to see?" Those are different, and the second one teaches you something.

A step log answers the second question directly. Here is how to use one for diagnosis.

### The diagnosis loop

**Attempt the grid yourself and note where you stop.** Not where you give up — where you actually stop making progress. Write down the cell you were looking at.

**Check the solver's next move at that exact point.** It will be one of six techniques, and it will tell you which cell it placed and why.

**Name the gap.** If the solver found a hidden single and you were scanning cells, the gap is "run-based scanning". If it found an intersection and you were looking at candidates individually, the gap is "intersection under short crossings".

**Practise that specific gap for a week.** Not the whole technique ladder — the one gap.

### What each gap feels like

- **Missed unique combination:** you were working a hard region while an easy clue sat unread elsewhere.
- **Missed universal digit:** you treated a two-combination total as uninformative and moved on.
- **Missed naked single:** you had the candidates right but had not updated them after a recent placement.
- **Missed hidden single:** you were looking at cells rather than runs.
- **Missed intersection:** you computed one run's candidates and stopped.
- **Needed a branch:** the puzzle was genuinely at the edge of what the cheaper techniques can do.

Most solvers discover they have one dominant gap, not five. Finding it is worth more than another twenty puzzles.

:::tip
Keep a note of the technique the solver used at every point you got stuck. After five grids, the most frequent entry is your weak technique, and it is almost never the one you assumed. Reading a Kakuro Solver step log is the fastest way to collect that data.
:::

:::mistake
Reading the full solution after failing, step by step from the beginning. You already know the first twenty steps — you did them. Jump straight to the point where you stopped, and read only the next two or three moves.
:::`,

  "kakuro-rules": `
## Common rule confusions, resolved

Three questions come up repeatedly, and each has a clean answer under the four rules.

### Can a digit appear twice in the same row?

Yes, provided the two cells are in different runs. A row of nine white cells is one run, so no repeat there. But a row divided by a black cell into a three-cell run and a four-cell run can hold the same digit in both — the runs are independent.

This is different from Sudoku, where a digit cannot repeat anywhere in a row. It is the single most common assumption carried over from Sudoku, and it causes solvers to eliminate candidates that are perfectly legal.

### Does every digit from 1 to 9 have to appear somewhere?

No. Digits are only constrained within runs. A 5×5 grid may never use a particular digit at all, and that is not an error.

Published puzzles vary: some setters like grids that use all nine digits somewhere, others do not care. Nothing in the rules requires it.

### What if a run has only one cell?

It is legal. A single white cell between two black cells has a run of length one, and its clue states the digit directly (1 through 9). Many setters avoid these because they give the solver a free cell, but they are not against the rules.

A grid with several single-cell runs solves faster than one without, which is worth knowing when you are judging difficulty.

:::tip
When a grid seems impossible, check the three rule-adjacent assumptions above before assuming a transcription error. Assuming duplicates are illegal across a whole row, or that all nine digits must appear, will both make a perfectly valid grid look contradictory.
:::

:::mistake
Applying Sudoku's row and column uniqueness rule to Kakuro. The no-repeat constraint is scoped to a run, not to a row or column. Eliminating a digit because it appears elsewhere in the same row — but in a different run — will remove legal candidates and eventually break the grid.
:::`,

  "choosing-kakuro-puzzles": `
## Building a practice ladder that actually works

If you are picking a collection to work through, four criteria matter more than any review.

**Difficulty progression.** The best collections open with grids solvable by unique combinations alone and build toward hidden singles and contradiction chains. A book that presents every puzzle at the same difficulty is one you will abandon halfway.

**Grid solutions.** A solutions section listing digit strings is nearly useless for learning. Full-grid reproductions let you compare your reasoning at the point it diverged.

**Margins.** Kakuro needs pencil marks. If the grid runs to the page edge, you cannot annotate candidates, and you will be working everything in your head — slower and more error-prone.

**Cell size.** 22 to 26 mm per cell is comfortable. Below 18 mm, clue legibility and pencil room both suffer, and below 15 mm most solvers start making transcription errors.

### What the cover will not tell you

Almost every Kakuro collection claims a difficulty spread. Many do not deliver one.

The way to check in person is to open to the hardest section rather than the first page. Publishers put their easiest puzzles first; the hardest section tells you what the book is actually for. If the hardest grid is barely harder than the easiest, the labels are decorative.

:::tip
Pick one collection at each of three levels rather than three at the same level — a beginner volume for combination recall, a mixed volume for daily practice, and a large-grid volume for endurance. That is a year of solving with no decision fatigue.
:::

:::mistake
Jumping to a large-grid collection before you are comfortable at 9×9. Large grids are not harder to reason about, but they are much harder to track, and a solver without notation discipline will spend more time correcting errors than solving.
:::`
};
