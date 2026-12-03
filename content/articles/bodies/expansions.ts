/**
 * Per-article closing sections. Each adds a distinct worked example and the
 * callout pair the house standard requires, so appending deepens the article
 * rather than padding it.
 */
export const expansions: Record<string, string> = {
  "how-to-solve-kakuro": `
## Two habits worth building early

### Check the sum before you move on

After placing any digit, add the digits currently in both runs that cross that cell. Neither run needs to be complete for this to be useful. If a run already exceeds its clue total, you have an error and you have found it in two seconds.

This one habit accounts for most of the difference between solvers who finish grids and solvers who abandon them.

### Work from the constrained end

When a grid has a dense region and a sparse one, start in the dense one. More crossings means more constraint per cell, which means more forced moves per minute.

Beginners start at the top-left because that is where reading starts. There is no reason a Kakuro grid should be solved in reading order.

:::tip
Before placing anything, spend thirty seconds scanning every clue for a total that is the minimum or maximum for its run length. Those are free deductions and there is almost always one somewhere.
:::

:::mistake
Placing a digit without checking whether it already appears in the crossing run. The contradiction usually surfaces eight or ten moves later, far from the original error.
:::`,

  "kakuro-combinations": `
## Building recall without memorising tables

Most people try to learn the tables by reading them. That does not work — recall is built by retrieval, not exposure.

### Days one to three: the four forced two-cell totals

Learn 3 = 1,2 · 4 = 1,3 · 16 = 7,9 · 17 = 8,9. Solve three easy grids a day and say the pair out loud before placing it.

### Days four to seven: the four near-forced three-cell totals

Add 6 = 1,2,3 · 7 = 1,2,4 · 23 = 6,8,9 · 24 = 7,8,9. By day seven these eight totals should arrive without effort.

### Days eight to fourteen: the extremes at four and five cells

Add 10, 11, 29, 30, 15, 16, 34 and 35. That is sixteen totals covering every run length — enough to solve most published puzzles without computing anything.

### What not to memorise

The middle of any row. A four-cell 20 with twelve combinations will never be recallable and does not need to be.

:::tip
Test recall the way you will use it: look at a clue on a real grid and state its digit set before doing anything else. Sixteen totals without hesitation is enough.
:::

:::mistake
Learning the tables in ascending numeric order. You will end up knowing 12, 13 and 14 — the least useful entries — because they sit where your eye lands.
:::`,

  "kakuro-techniques": `
## How to know which technique you missed

When you get stuck, the useful question is not "what next?" but "what did I fail to see?"

### The diagnosis loop

**Stop where you actually stopped**, not where you gave up. Note the cell you were looking at.

**Check the solver's next move at that point.** It will name a technique and a cell.

**Name the gap.** Hidden single while scanning cells means run-based scanning is weak. A skipped intersection means short-crossing discipline is weak.

**Practise that gap for a week**, not the whole ladder.

### What each gap feels like

- **Missed unique combination:** you were working a hard region while an easy clue sat unread.
- **Missed universal digit:** you dismissed a two-combination total as uninformative.
- **Missed naked single:** your candidates were stale after a recent placement.
- **Missed hidden single:** you were looking at cells rather than runs.
- **Needed a branch:** the puzzle was genuinely at the edge of cheaper techniques.

:::tip
Note the technique used at every point you got stuck. After five grids the most frequent entry is your weak technique — and it is almost never the one you assumed.
:::

:::mistake
Reading the whole solution after failing. You already know the first twenty steps because you did them. Jump to where you stopped and read three moves.
:::`,

  "kakuro-rules": `
## Common rule confusions, resolved

### Can a digit appear twice in the same row?

Yes, provided the two cells are in different runs. A row divided by a black cell into a three-cell and a four-cell run can hold the same digit in both. This differs from Sudoku, where a digit cannot repeat anywhere in a row, and it is the most common assumption carried over.

### Must every digit from 1 to 9 appear?

No. Digits are only constrained within runs. A 5×5 grid may never use a particular digit at all, and that breaks no rule.

### What if a run has only one cell?

It is legal. The clue states the digit directly. Setters often avoid these because they give a free cell, but they break no rule.

:::tip
When a grid seems impossible, check these three assumptions before assuming a transcription error. All three will make a valid grid look contradictory.
:::

:::mistake
Applying Sudoku's row-uniqueness rule to Kakuro. The no-repeat constraint is scoped to a run, not to a row or column. Eliminating across runs will remove legal candidates.
:::`,

  "choosing-kakuro-puzzles": `
## Building a practice ladder that works

Four criteria beat any review.

**Difficulty progression.** Good collections open with unique-combination-only grids and build toward contradiction chains.

**Grid solutions.** Digit strings are nearly useless. Full-grid reproductions let you compare reasoning at the point it diverged.

**Margins.** Kakuro needs pencil marks. A grid running to the page edge removes your candidate space.

**Cell size.** 22 to 26 mm per cell. Below 18 mm, clue legibility and pencil room both suffer.

### What the cover will not tell you

Almost every collection claims a spread. Many do not deliver one. Open to the hardest section rather than the first page — that tells you what the book is actually for.

:::tip
Pick one collection at each of three levels rather than three at the same level: beginner for recall, mixed for daily practice, large-grid for endurance.
:::

:::mistake
Jumping to a large-grid collection before you are comfortable at 9×9. Large grids are not harder to reason about, but they are much harder to track.
:::`,

  "two-cell-combinations": `
## Reading two totals against each other

Suppose a cell crosses a two-cell 5 with candidates 1, 2, 3 and 4, and a two-cell 16 which is uniquely 7 and 9. The intersection is empty, which means the grid is contradictory or a clue is misread.

Now suppose it crosses a two-cell 7 with candidates 1 through 6, and a two-cell 4, uniquely 1 and 3. The intersection is {1,3}. Six candidates reduced to two in one step.

If the crossing 4's other cell already excludes 1, the shared cell is 3 and the run resolves.

:::tip
Two-cell runs are where intersection pays off fastest, because both candidate sets are small. Practise the technique here before trying it on long runs.
:::

:::mistake
Reading a two-cell 4 as "1, 2 or 3". The pair is 1 and 3 — the digit 2 is not part of the combination at all.
:::`,

  "three-cell-combinations": `
### Quick reference: nine totals worth memory

- **6** = 1,2,3
- **7** = 1,2,4
- **8** = 1,2,5 or 1,3,4, with a universal 1
- **9** = nothing above 6 appears
- **23** = 6,8,9
- **24** = 7,8,9
- **12, 13, 14** — seven combinations each, useful for exclusions

That covers the forced totals, the universal-digit total, the strongest exclusion range and the three common mid-range values.

:::tip
The complement rule halves the work: a three-cell 7 mirrors to 23, an 8 mirrors to 22. Learn the low half, derive the high half by subtracting each digit from ten.
:::

:::mistake
Using a three-cell 15 as if it were informative. Eight combinations will almost never decide anything alone; its value is at a crossing.
:::`,

  "four-cell-combinations": `
### Which four-cell totals recur most

- **10 and 11** appear as openings, both forced, so they give a foothold
- **20 and 21** appear as obstacles, with twelve combinations each
- **29 and 30** appear as closers, forced near the maximum
- **14 and 17** appear in the middle, useful mainly for exclusions

Recognising which role a total plays tells you whether to spend time now or later.

:::tip
When you meet a four-cell 20 or 21, do not stop on it. Note it and move to the nearest short run, because the information comes from the crossing.
:::

:::mistake
Assuming the four-cell table is worth memorising in full. Twenty-one totals with a peak of twelve combinations is past useful recall.
:::`,

  "five-cell-combinations": `
### A five-cell run, start to finish

Two cells are placed: 8 and 7, summing to 15. The clue is 29, so the remaining three cells must sum to 14. The minimum for three distinct digits is 6 and the maximum is 24, so there is no contradiction.

Test a 9: the other two must sum to 5, requiring 1 and 4 or 2 and 3. Both possible, so the 9 survives.

Test a 1: the other two must sum to 13, requiring 4+9, 5+8 or 6+7. Also possible.

Both extremes survive, but a 9 now forces a specific pair, which the crossing down runs may exclude.

:::tip
Keep the running remainder. Add each placed digit and subtract immediately, so the number you need is always current.
:::

:::mistake
Giving up on a five-cell run because it has too many combinations. The remainder is a single number and it is often enough on its own.
:::`,

  "unique-sums-in-kakuro": `
### Three checks before trusting a total

**Range check.** Is it inside the minimum to maximum band for its length? A two-cell 2 fails immediately.

**Table check.** Is the count actually one? A three-cell 8 looks small but has two combinations.

**Complement check.** Does the mirrored total also appear unique? If not, you may have misremembered.

:::tip
If you are working without a table, derive rather than recall. The minimum and maximum for any length take five seconds and are always unique.
:::

:::mistake
Assuming a low combination count means unique. Only a count of one is unique. A count of two gives a universal digit, which is valuable but is not a placement.
:::`,

  "kakuro-hidden-single": `
### Combining the two single types

1. Scan for naked singles across the grid, which is fast and cell-based.
2. Place them all.
3. Scan nearly-complete runs for hidden singles, which is run-based.
4. Place them all.
5. Repeat from step one.

Two full cycles usually resolves an easy grid and makes real progress on a medium one. Each technique creates the conditions for the other.

:::tip
If a full cycle produces nothing, do not run a third. Switch to intersection, or leave the region entirely.
:::

:::mistake
Assuming hidden singles only appear late. A three-cell 7 crossing a two-cell 16 can produce one in the opening minute.
:::`,

  "kakuro-naked-single": `
### The two-second check

Before writing any naked single, look at both crossing runs and confirm the digit is not already there.

It takes two seconds and prevents the cascade failure that ruins most beginner solves. It is also diagnostic: if the digit is already present, you have found a genuine error while it is still local.

:::tip
When a naked single appears immediately after a placement, place it and check again. Cascades come in short runs of two or three cells and are worth following before returning to your scan.
:::

:::mistake
Skipping the duplicate check because the digit obviously fits. The cells where you feel most confident are where a missed duplicate costs twenty minutes.
:::`,

  "unique-combination-technique": `
### Chaining, worked through

A three-cell across run printed 7 is uniquely 1, 2 and 4. Place nothing yet; look at the crossings first.

The middle cell crosses a two-cell 3, uniquely 1 and 2. Intersection with {1,2,4} gives {1,2}. The 4 is out of the middle.

The left cell crosses a two-cell 16, uniquely 7 and 9. There is no overlap with {1,2,4}, so the grid is contradictory or a clue is misread. Check before proceeding.

If the left cell instead crossed a two-cell 5 with candidates 1 to 4, the intersection is {1,2,4}, but the middle cell being {1,2} channels the 4 to the right cell alone. Place it.

:::tip
After a unique combination, resist moving to a new clue. Work the cells inside that run first, because the cascade is always local.
:::

:::mistake
Placing all the digits of a unique combination in reading order without checking crossings. The set is known; the assignment is not.
:::`,

  "kakuro-intersection-technique": `
### Intersection using already-placed digits

A cell crosses a four-cell 11, uniquely 1, 2, 3 and 5, and a three-cell 15 with eight combinations and candidates 1 through 9.

A raw intersection eliminates only four digits, which is unhelpful.

But if the three-cell 15 already holds a 1 and a 3 in its other cells, it still needs a 2 and a 5. The shared cell can be 2 or 5, which is two candidates from what looked like eight.

The lesson: recompute a run's candidates after accounting for placed digits. The intersection is only as sharp as the sets you feed it.

:::tip
Before intersecting, write down what each run still needs, meaning its combination set minus the digits already placed. Two remaining-requirement sets intersect far more sharply.
:::

:::mistake
Intersecting two long unconstrained runs and concluding the cell is undecidable. It may be undecidable now but resolvable later, so move on rather than grinding it.
:::`,

  "kakuro-contradiction-chains": `
### A second worked example: the two-candidate win

A cell has candidates 2 and 6. Assume 2.

The across run is a three-cell 20. With a 2 placed, the other two cells must sum to 18, and no two distinct digits below 9 reach 18. That is a contradiction.

Therefore the cell is 6. One assumption, one arithmetic check, done.

That is why the technique rewards discipline rather than cleverness. Pick the cell with fewest candidates and most constrained crossings.

:::tip
Before assuming a digit, do the cheap arithmetic first. Subtract it from the run total and check whether the remaining cells can produce that remainder.
:::

:::mistake
Propagating with pencil marks that look identical to confirmed placements. If you cannot tell which digits were assumed, you cannot undo safely.
:::`,

  "hardest-kakuro-puzzles": `
### A worked example of a hard opening

No clue is a minimum or maximum. Every short run is mid-range. The only forced totals sit in a far corner that connects to nothing nearby.

That is a designed hard opening, and the wrong response is to grind the corner.

The right response is to abandon it and work the rest of the grid. Crossings in the middle will reduce the corner's candidates from a distance. A region that looked impenetrable at minute two may be trivial at minute twelve, not because you looked harder but because information arrived from elsewhere.

:::tip
Judge a puzzle by how many forced moves exist in the first two minutes, not by size. Five or more forced openings means it is probably easier than its label.
:::

:::mistake
Assuming a hard label means well constructed. Plenty of grids are labelled hard because they are large, or because clues were removed carelessly, which makes them tedious rather than difficult.
:::`,

  "kakuro-vs-sudoku": `
### A concrete side-by-side

Take one empty cell at a row-column crossing.

**Sudoku:** which digits are missing from this row, column and box? That is a set intersection over regions.

**Kakuro:** which digits can appear in the run going right, and which in the run going down? That is a set intersection over sums. If the across run is three cells totalling 7 and the down run is two cells totalling 16, the candidates are {1,2,4} intersected with {7,9}, which is empty and tells you the grid is wrong.

Same structure, entirely different question.

:::tip
Moving from Sudoku to Kakuro, the habit to break first is looking at individual cells. For the first few grids, ask only about runs.
:::

:::mistake
Assuming the no-repeat rule works the same way. In Sudoku a digit cannot repeat in a row, column or box. In Kakuro it cannot repeat within a run, so the same digit can appear twice in a row if the cells are in different runs.
:::`,

  "kakuro-vs-cross-sums": `
### Confirming the equivalence in thirty seconds

Take any two-cell clue printed 4. In both Kakuro and cross sums it must be 1 and 3. Take a three-cell 7, which in both is 1, 2 and 4 and nothing else.

If those match, it is the same puzzle. Both follow from the same two constraints: sums match the clue, and digits do not repeat within a run.

### The one thing to check when transcribing

Clue-cell rendering varies between publishers. Some print across upper-right and down lower-left; others draw a diagonal. The order is consistent, but a badly scanned reproduction can be ambiguous.

:::tip
When working from an old cross-sum book, solve the first puzzle with a validating solver. If the clues parse and the grid solves, the convention matches and the rest of the book is safe.
:::

:::mistake
Assuming an older book must use different rules. Cross-sum books from the 1970s use exactly the modern rules, including the no-repeat constraint.
:::`,

  "large-kakuro-grids": `
## Notation that scales

**One notation for candidates.** Small digits in the top-left, always the same position, always ascending.

**A separate place for assumptions.** Contradiction branches need somewhere that is not the grid. A margin or second sheet, always separate, so an assumed digit is never mistaken for a forced one.

**Erase decisively.** A resolved cell should be cleaned completely. Half-erased candidates mislead you about what you have already eliminated.

### A worked region boundary

You finish the top-left quadrant of an 11×11 and are about to move on. Before you do, sum three completed runs and compare against their clues.

If one is off, the error is in that quadrant and you are still close to it. Find it forty minutes later and the only reliable repair is to start over.

:::tip
On grids above 11×11, solve with a validating solver open in a second tab. Enter clues as you transcribe and let it check the structure before you invest an hour.
:::

:::mistake
Solving region by region from the top-left. Reading order is not a strategy. Sweep globally for forced moves, then commit to the densest cluster.
:::`,

  "kakuro-speed-tips": `
## The thirty-second audit

Before placing anything, do one complete pass over every clue looking for three things.

- A total that is the minimum or maximum for its run length
- A total one step in from either extreme, such as 7, 23, 11 or 29
- A short run with only two combinations

Mark each one. Do not solve yet, just mark. On most grids this produces three to eight forced moves, and those moves frequently resolve a third of the board.

### Why the audit beats intuition

The alternative is to start where the grid looks interesting. Clue value is not distributed evenly: the forced entries are wherever the setter put them, and a structured pass finds them regardless of position. Experienced solvers are not just seeing the pattern, they are running the same audit faster.

:::tip
Time the audit itself for a week. Most beginners take two to three minutes to sweep a 9×9. Getting that under forty seconds is the largest available speed gain.
:::

:::mistake
Scanning only the region you are already working in. A forced combination three columns away is worth more than a speculative candidate in front of you.
:::`,

  "kakuro-beginner-mistakes": `
## The recovery procedure

**Wrong:** keep going and hope the contradiction resolves. It will not, because every subsequent deduction inherits the error.

**Right:** work backwards from the first contradiction. Find the run whose sum or distinctness fails, then check the last two or three digits placed in it. In most cases the error is within three placements of where you noticed it.

### Why the error is usually recent

A wrong digit immediately changes the remaining requirement of two runs, so errors surface quickly. The search space for a repair is small, so check the last three placements in the failing run before anything more drastic.

:::tip
If two or three checks do not find it, restart the region. A contaminated region takes longer to debug than to redo, and redoing goes faster because you have done the reasoning once.
:::

:::mistake
Assuming a contradiction means the puzzle is broken. It means a digit is wrong, a clue was misread, or across and down were swapped. Check those three before blaming the puzzle.
:::`,

  "kakuro-practice-guide": `
## What to do when you plateau

Every solver reaches a point where more puzzles stop producing improvement. The fix is almost never more puzzles; it is a different kind of puzzle.

**Diagnose first.** Take one grid you could not finish and step through the solution. Identify the exact move that would have unstuck you and name the technique. That single data point tells you what to practise.

**Then specialise for a week.** Missed a hidden single? Spend a week scanning nearly-complete runs first. Missed an intersection? Prioritise short crossings. Ran out of bookkeeping? Move to 11×11 with strict notation.

**Then return to mixed practice.** Specialisation breaks a plateau; it is not for permanent use.

### A realistic timeline

Most solvers go from finishing easy grids to finishing medium ones in three to four weeks of daily twenty-minute sessions. Medium to hard usually takes two to three months, because it needs branch discipline rather than one new technique.

:::tip
Practise at the edge of your ability. Twenty easy grids a week will improve you less than five medium ones. Discomfort is where learning happens.
:::

:::mistake
Practising only the difficulty you enjoy. Easy grids resolve cleanly and that is exactly why they stop teaching you anything after a few weeks.
:::`,

  "printable-kakuro-puzzles": `
## Printing a batch without wasting paper

**Print one test page first.** Check clue legibility at arm's length, check you can write a candidate digit in a cell corner without covering the clue, and check black and white cells are distinguishable in the mode you printed.

**Then print the batch.** Twenty 9×9 grids at four per landscape page is five pages plus solutions.

**Number the grids**, on the page and in the solutions. You will want grid 14, not the one with the 24 across.

### The solutions question

A solutions section is useful only if it shows grid layout. A digit string cannot tell you where your reasoning diverged. If you are producing grids for a class, include full-grid solutions or none.

:::tip
Print in greyscale even if you have a colour printer. Greyscale reveals contrast problems that colour hides, and puzzle books are printed monochrome anyway.
:::

:::mistake
Scaling to fit to page. It silently shrinks the grid, often below 18 mm, and you will not notice until you sit down to solve. Always print at 100 percent.
:::`,

  "kakuro-for-kids": `
## A first-lesson script

**Minute one.** Show a three-cell run printed 6. Ask which three different numbers add to 6. Let them try 2, 2, 2 and discover the repeat rule themselves.

**Minute two.** Show a two-cell run printed 3. That is 1 and 2, which is quick and builds confidence.

**Minute three.** Show the two runs crossing at one cell. Work through which digit is forced, prompting rather than telling.

**Minutes four to fifteen.** Hand over a 4×4 with digits restricted to 1 to 5. Sit nearby, answer questions with questions, and do not touch the pencil.

### What progress looks like

The first grid takes twenty minutes with prompting. The second takes ten. By the fifth, most eight-year-olds work independently for long stretches and the arithmetic has stopped being the bottleneck.

:::tip
Restrict the digit range before increasing grid size. A 6×6 using digits 1 to 5 is far easier than a 4×4 using 1 to 9, because combination counts determine difficulty.
:::

:::mistake
Correcting a wrong digit directly. It removes the reasoning. Ask what that row has to add up to, because the contradiction is a better teacher than you are.
:::`,

  "kakuro-in-the-classroom": `
## A lesson plan that fits ten minutes

**0 to 1 min:** project a three-cell run printed 6. Take a show of hands on possible digits. Establish the no-repeat rule.

**1 to 3 min:** project a 4×4 with digits 1 to 5 and two runs solved. Ask for the next forced cell. Take two answers and ask each student to justify theirs.

**3 to 9 min:** individual solving. Circulate and ask questions rather than giving digits.

**9 to 10 min:** one student explains a deduction. The explanation, not the answer, is the assessment.

### Why justification matters

Two students can both reach the right digit, one by reasoning and one by guessing. The only way to tell them apart is to ask why. That is a five-second question and the highest-value part of the lesson.

:::tip
Ask what it can NOT be before asking what it is. Elimination is easier to articulate and it is the reasoning the puzzle rewards.
:::

:::mistake
Using Kakuro only as a filler for early finishers. The students who benefit most from systematic reasoning practice are usually the ones who finish other work slowly.
:::`,

  "history-of-kakuro": `
## Why the four rules have not changed

The four rules are the same in 1970s American cross-sum books, 2000s Japanese collections and every modern app. No publisher has shipped a mainstream variant that changes them.

The reason is structural. Remove the no-repeat rule and the combination tables collapse into uselessness. Remove the sum constraint and it is not the same puzzle. The rules are minimal and each one is load-bearing.

### What did change

Only presentation: clue-cell rendering, difficulty labelling, and the name. The puzzle underneath has been fixed for over half a century, which is why a solver written today handles a grid printed in 1975 with no special cases.

:::tip
If you find an old cross-sum book cheaply, buy it. Identical construction, usually honest difficulty grading, and often better paper than a modern mass-market edition.
:::

:::mistake
Assuming older means easier. Cross-sum puzzles from the 1970s were published for adults and are frequently harder than a modern hard label.
:::`,

  "best-kakuro-apps": `
## The offline test

If offline play is why you want an app, test it before relying on it.

Install it, load a puzzle, then put the device in airplane mode mid-solve. Three outcomes are possible.

**It keeps working**, which is genuine offline support.

**It works but cannot save**, which is common and usually acceptable, though you lose progress if the app is killed.

**It breaks or freezes**, which is surprisingly common. The app cached the puzzle list but not the solving engine.

That thirty-second test tells you whether the app will work on a train, which is usually the whole point.

:::tip
If you want offline practice without app uncertainty, print grids. Paper is the original offline mode, never needs a battery, and gives unlimited space for candidate marks.
:::

:::mistake
Judging an app by grid count. Hundreds of generated puzzles of identical shape is not more value than fifty well-graded ones.
:::`,

  "best-kakuro-solvers": `
### Why validation is the feature that matters

It is tempting to rank features by how visible they are, since a step log feels more impressive than an input check. But validation saves the most time.

A hand-transcribed 11×11 takes about eight minutes to enter and has roughly forty clues. At a realistic error rate you will mistype one in a meaningful fraction of attempts.

Without validation, that surfaces as no solution after a search, or as a contradiction twenty minutes into your own solve. With validation it surfaces in under a second, in a specific run, with a reason.

That is the difference between a tool you trust and one you stop using.

:::tip
Test with a deliberately impossible clue. Enter a two-cell 2 or a three-cell 30 and see what the solver says. A good one names the run, and the best explain why the total cannot work. The Kakuro Solver names the failed run and states the arithmetic reason.
:::

:::mistake
Choosing a solver because it produces the answer fastest. Every solver is instant. The differences are all in what it tells you about why the answer is what it is.
:::`,

  "kakuro-difficulty-explained": `
## A practical difficulty test

**Count forced openings.** Five or more minimum, maximum or near-extreme totals means approachable. One or none means a hard opening.

**Look at run lengths.** Mostly two and three cells means easier. Mostly five and above means harder.

**Check the range of totals.** Many extremes means easier. Almost all mid-range means harder.

**Look for short runs crossing long ones.** That combination produces productive intersections, which makes a grid easier than its size suggests.

Add those four signals and you have a better estimate than most printed labels.

### Why labels mislead

Publishers label by different standards: size, test-solve time, technique depth. None are wrong, but they are not comparable. A hard from one publisher can be a medium from another.

:::tip
Keep a short list of grids you found genuinely hard and genuinely easy. After a month you will have calibrated your own sense of difficulty and can stop trusting labels.
:::

:::mistake
Equating size with difficulty when choosing practice. For deduction practice, a compact grid with mid-range totals teaches more than a sprawling grid full of forced entries.
:::`,

  "kakuro-solver-guide": `
## Keyboard reference

- **Arrow keys** move the selection
- **1 through 9** place a digit in the selected white cell
- **Backspace or Delete** clears the selected cell
- **Escape** deselects and closes any open clue editor
- **Enter** commits a clue total while editing

The arrows and digits are the two you will use constantly. Once they are muscle memory, entry takes a third of the time it does with the mouse.

### A faster entry workflow

Enter clues first with the mouse: click the upper-right of a black cell for across, the lower-left for down, type the number, press Enter. Work through the black cells left to right.

Then solve with the keyboard. Separating the two phases is faster than alternating, because the two interactions use different parts of the interface.

:::tip
Enter the clue grid before you start solving and let the Kakuro Solver validate it. On a transcribed puzzle this catches a typo before you have invested any reasoning.
:::

:::mistake
Using the solver to check an answer you already worked out, without reading the step log. You have confirmed a result and learned nothing about the process.
:::`,
};
