/**
 * Second-pass additions for articles that were marginally under the 1,000-word
 * target. Each adds a distinct, useful section rather than padding.
 */
export const topUps: Record<string, string> = {
  "kakuro-hidden-single": `
### Why this technique feels unfamiliar at first

If you come from Sudoku, hidden singles are familiar in principle and unfamiliar in execution, because the unit is different.

In Sudoku the unit is a row, column or box — a fixed, visible group. In Kakuro the unit is a run, which is bounded by black cells and has no visual emphasis of its own. Your eye is not drawn to it the way it is drawn to a Sudoku row.

The practical fix is to make runs visible to yourself. Trace them mentally with a finger, or pick one run and work it completely before moving on. Once you have scanned runs as units a few dozen times, the pattern becomes automatic and you stop noticing the effort.

### A quick check for near-complete runs

Before scanning a run digit by digit, count its empty cells and its unplaced digits.

- Two empty cells, two digits left: this is a naked-pair situation, check both cells against their crossings.
- Two empty cells, three or more digits left: something is wrong, since at least one required digit has no home.
- One empty cell: the digit is determined immediately by subtraction.

That thirty-second survey across the whole grid tells you where the hidden singles are likely to be, so you do not scan runs that cannot produce one.
`,
  "kakuro-naked-single": `
### Building the candidate habit

The main practical obstacle with naked singles is tracking candidates accurately without slowing down.

There is a middle path between "hold everything in your head" and "write nine digits in every cell", and it works well on grids up to about 11×11.

The rule is: only track cells that are actively constrained. A cell whose two runs each have six or more candidates is not worth tracking. A cell whose two runs each have three or fewer almost always is.

So instead of a full candidate grid, keep a short mental or marginal list of the five or six cells that are close to resolving, and update them after every placement. When one of them drops to a single candidate, place it and remove it from the list.

That approach keeps the bookkeeping proportional to what actually matters, and it is why experienced solvers can work quite large grids without any pencil marks at all.

### Recognising when you have stopped making progress

A useful early-warning signal: if you have read the same cell three times and not written anything, you are not looking at a naked single. Move.

That sounds trivial and it is genuinely effective. Most wasted time in Kakuro is spent re-examining the same two or three cells, and naming the behaviour is often enough to stop it.
`,
  "unique-combination-technique": `
### The distinction from a near-unique total

It is worth restating this precisely, because it is the mistake that does the most damage.

A **unique** total has exactly one valid digit set. A three-cell 7 is unique: 1, 2, 4 and nothing else.

A **near-unique** total has two. A three-cell 8 has 1,2,5 and 1,3,4. The digit 1 is universal, so you know a 1 must be in the run, but you cannot place any other digit and you cannot place the 1 either.

The safe deductions from a near-unique total are:

- The universal digit must appear somewhere in the run
- Every digit absent from both combinations is excluded
- The run's remaining cells are constrained but not determined

The unsafe deduction — and the one that breaks grids — is treating any of the two-combination digits as forced. They are not, and placing one produces a contradiction that may take ten minutes to trace.

### A quick sanity test

If you are unsure whether a total is unique, ask whether you could rearrange the same digits into a different valid combination. If you can, it is not unique. A three-cell 8 rearranges to 1,3,4, so no. A three-cell 7 has no rearrangement, so yes.
`,
  "kakuro-intersection-technique": `
### Intersection after a cascade

The most productive time to intersect is immediately after a placement has landed, because both runs crossing that cell have just become more constrained.

Say you place a 3 in a cell that belongs to a four-cell 11 and a three-cell 15. Both runs have lost the digit 3 and both have gained information about what remains. Every other cell in those two runs now has a sharper candidate set.

So before you move on, look at the other cells in those two runs and intersect each one against its perpendicular run. On a busy grid this typically produces one or two new placements, which in turn sharpen their neighbours.

That is the cascade, and intersection is the engine of it. Solvers who place a digit and then look for a new region are leaving the cascade unused.

### When to stop following a cascade

Follow it until two consecutive intersections produce nothing. That is the natural end of a cascade, and continuing past it is just grinding with extra steps.
`,
  "kakuro-vs-cross-sums": `
### Why the naming confusion persists

The confusion is durable because both names are still in active use, by different groups, for the same object.

Newspaper puzzle columns and modern apps use Kakuro almost exclusively. Older puzzle-book publishers, second-hand sellers and long-time solvers often still use cross sums. So a person searching for one term will find a completely different slice of the available material than a person searching for the other.

That has a practical consequence for anyone learning the puzzle: the technique vocabulary in older material is thinner. Cross-sum books tend to give you puzzles and solutions without much explanation, because they were published for a market that expected to work things out. Modern Kakuro material is far more likely to explain technique.

So the useful pattern is: buy cross-sum books for cheap practice puzzles, and read Kakuro material for the technique. Same puzzle, complementary resources.
`,
  "history-of-kakuro": `
### What the naming history teaches about puzzle design

One observation worth drawing out: Kakuro survived the post-Sudoku boom because it was harder to exhaust.

Puzzle formats that collapse into a single dominant solving technique have a short commercial life, because solvers master the technique and move on. Kakuro resists that, because its difficulty scales along two independent axes — combination rarity and run structure — and because combination recall itself improves measurably over time.

That gives publishers a way to grade difficulty honestly across a long series, which in turn supports a book market. It also gives solvers a sense of progression, which is what keeps them coming back.

The four rules have never needed revision to support that. Which is unusual, and probably the strongest evidence that the original design was good.
`,
  "kakuro-vs-sudoku": `
### A note on which puzzle builds which skill

If you are choosing between them for a specific purpose rather than for enjoyment, the split is reasonably clear.

**Kakuro builds arithmetic fluency.** Constant work with number bonds, remainders and distinct-digit sums is genuine mental arithmetic practice. It is the better choice if you want to keep addition sharp.

**Sudoku builds pure pattern recognition.** No arithmetic, no vocabulary — just structure. It is the better choice if you want a puzzle that exercises visual scanning and spatial logic.

**Both build verification discipline**, which is the habit of checking a result rather than assuming it. That transfers to almost anything.

For most people the honest answer is that they are different enough that playing both is not redundant, and neither is a substitute for the other.
`,
};
