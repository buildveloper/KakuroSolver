/**
 * Supporting article bodies, part B (comparisons, practice, products).
 */
export const supportingBodiesB: Record<string, string> = {
  "hardest-kakuro-puzzles": `Ask solvers what makes a Kakuro hard and most will say grid size. That is wrong, and it is why people get blindsided by a 7×7 that takes an hour and breeze through a 15×15 in twenty minutes.

Here is what actually drives difficulty, how setters create it deliberately, and how to approach a grid that is genuinely hard.

## Size is the weakest signal

Larger grids are harder to *track*, not harder to reason about. That is a real difficulty, but it is a bookkeeping difficulty, and it is a different skill from deduction.

A compact grid with unfriendly clues can demand technique you have never used. A large grid with generous short runs can be solved almost entirely by combination recall. If you want to practise deduction, choose small grids with awkward clues. If you want to practise endurance, choose large grids with big cells.

## What actually makes a puzzle hard

### Starting information

A grid where the opening moves are all unique combinations is easy regardless of size. A grid with no forced openings requires candidate work from move one, which is a completely different experience.

Setters who want a gentle puzzle guarantee a handful of forced openings. Setters who want difficulty remove them deliberately.

### Run length distribution

Short runs (two to three cells) generate forced digits because their combination counts are small. Long runs (five or more cells) generate exclusions because their combination counts are large.

- Many short runs → easier
- Dominated by long runs → harder
- Mixed → medium

This is the single biggest reason two grids of identical size can differ so much in difficulty.

### Combination rarity of the chosen totals

A setter can take an ordinary grid and make it much harder by replacing extremes with mid-range totals. A two-cell 3 becomes a two-cell 10; a three-cell 7 becomes a three-cell 15. The layout is identical, the solve is not.

### Technique depth required

The strongest predictor of all. A grid solvable by unique combinations alone is easy. One that needs hidden singles is medium. One that needs a contradiction chain is hard, no matter its size.

:::tip
Judge a puzzle by how many forced moves exist in the first two minutes, not by how big it is. If you find five or more forced openings immediately, it is probably an easier grid than its label claims.
:::

## A worked example of a hard opening

Suppose you start a grid and find the following: no clue is a minimum or maximum for its length, every short run is mid-range, and the only forced totals sit in a far corner that connects to nothing nearby.

That is a designed hard opening. You have two options, and the wrong one is to grind the corner.

**The wrong approach:** stare at the corner, add pencil marks, try to force something.

**The right approach:** abandon the corner and work the rest of the grid. Crossings in the middle will reduce the corner's candidates from a distance. This is counter-intuitive and it is almost always right.

### Why leaving a region works

Every placement anywhere on the grid removes candidates from the runs that cross it. A region that looked impenetrable at minute two may become trivial at minute twelve, not because you looked harder, but because information arrived from elsewhere.

The instinct to grind is strong and it is the single biggest time sink in hard-grid solving.

## Why setters make puzzles hard on purpose

Difficulty is a design decision, not an accident. Understanding the tools helps you recognise what a puzzle is testing.

- **Removing easy clues.** Delete the two or three extremes that would give a foothold and the same layout becomes much harder.
- **Choosing mid-range totals.** Replace a two-cell 3 with a two-cell 10; same length, three more combinations.
- **Lengthening runs.** Fewer black cells means longer runs and fewer constraints per cell.
- **Breaking symmetry.** Symmetrical clue placement tends to produce smoother solves; asymmetric grids force longer chains.

:::mistake
Assuming a "hard" label means the puzzle is well constructed. Plenty of published grids are labelled hard simply because they are large, or because the setter removed clues carelessly, leaving a puzzle that is tedious rather than difficult. Trust your experience over the label.
:::

## How to approach a genuinely hard grid

1. **Map the forced moves first, even if there are none.** Knowing there are no uniques is information — it tells you to start candidate work immediately rather than scanning.
2. **Work the long runs for exclusions.** High combination counts still give strong exclusion ranges.
3. **Find the densest crossing cluster.** Regions where many runs meet have the most constraint per cell.
4. **Accept a branch if you must**, but record it. See [contradiction chains](/learn/kakuro-contradiction-chains).
5. **Validate constantly.** Hard grids are where a single early error becomes unrecoverable.

## The tell that you are stuck versus the puzzle being hard

If you have swept the whole grid for unique combinations, hidden singles and intersections and found nothing, the puzzle is hard — that is not your fault. If you have only scanned the region you are focused on, you probably have not scanned enough.

A useful habit: after any stall, do one complete grid sweep before concluding the puzzle needs advanced technique. It takes a minute and prevents most false "impossible" conclusions.

## What to take away

Difficulty comes from low starting information, long runs, mid-range totals and required technique depth — not from grid size. Setters create hardness deliberately by removing footholds and choosing unhelpful totals.

When you meet a genuinely hard grid, work breadth-first, leave stalled regions, and validate relentlessly.

The [difficulty guide](/learn/kakuro-difficulty-explained) explains how the [free Kakuro Solver](/) rates grids by technique depth rather than size, and you can test any hard grid you like by entering it into the solver and reading the step log. The [combination helper](/kakuro-combinations) is the fastest way to characterise the long runs that make a hard puzzle hard.`,

  "kakuro-vs-sudoku": `**Short answer: it depends.** Kakuro is harder if mental arithmetic is hard; Sudoku is harder if you dislike pattern scanning. A small Kakuro gives forced runs immediately; a large Sudoku can stall. Neither is universally harder. Try a small grid in the [free Kakuro Solver](/) with the [combination tables](/kakuro-combinations) open.

Kakuro and Sudoku both use the digits 1 to 9 and both show up on the same puzzle pages, which leads people to assume they are variations on one idea. They are not. The constraints are different in kind, and that difference shapes everything about how they are solved.

| | Kakuro | Sudoku |
|---|---|---|
| Grid and clues | Black cells print two totals: the run to the right and the run below | A 9×9 grid with a few cells already filled, and no printed totals |
| How the numbers work | Every run of digits must add up to its clue | The digits only mark position; any nine distinct symbols would play the same |
| Repeating digits | No digit repeats inside a single run | No digit repeats in a row, a column or a box |
| Skills needed | Sum combinations, plus candidate crossing at every cell | Candidate elimination and pattern recognition |
| Which to try first | If arithmetic and immediate footholds sound good | If you would rather spot patterns than add |

Here is the honest comparison: what is actually different, which skills transfer, and how to choose.

## The constraints are different types

**Sudoku:** place 1 to 9 in each row, column and box with no repeats. The digits have no arithmetic meaning — you could replace them with nine colours and the puzzle would be identical.

**Kakuro:** place digits so each run sums to its clue, with no repeats within a run. The digits have arithmetic meaning; the totals *are* the puzzle.

That is the fundamental difference. Sudoku is a positional constraint problem. Kakuro is an arithmetic constraint problem that happens to use a grid.

## How the difficulty curves differ

Sudoku difficulty comes from how many elimination techniques are needed. Easy puzzles fall to naked and hidden singles; hard ones need pointing pairs, X-wings, fish patterns and chains.

Kakuro difficulty comes from combination rarity and run structure. Easy puzzles have many unique and near-unique totals; hard ones have long runs with mid-range totals and few extremes.

The curves feel different in practice:

- **Sudoku starts slow and accelerates.** Early moves are sparse, then the grid collapses.
- **Kakuro starts fast and slows.** Unique combinations give immediate placements, then the middle gets harder.

That is why many solvers find Kakuro more satisfying on easy puzzles and Sudoku more satisfying on hard ones.

## What transfers between them

**Transfers well:** candidate elimination, naked singles, hidden singles, and the discipline of not writing possibilities as facts.

**Does not transfer:** almost everything positional. X-wings, pointing pairs, box-line reductions and fish patterns have no Kakuro equivalent, because Kakuro has no unit constraint spanning an entire row.

**Transfers in reverse:** combination arithmetic has no Sudoku analogue at all. Kakuro solvers moving to Sudoku often find the lack of arithmetic feedback disorienting.

## A worked comparison

Take the same 3×3 region in each puzzle type.

In **Sudoku**, you would look at what digits are missing from the row, the column and the box, then eliminate. The reasoning is entirely about placement — *where can this digit go?*

In **Kakuro**, you would look at the clue totals of the runs passing through those cells, derive their possible digit sets, and intersect. The reasoning is entirely about arithmetic — *what can this run contain?*

Same cells, completely different questions. That is why the two puzzles feel unrelated once you get past the visual similarity.

:::tip
If you are fluent in Sudoku and new to Kakuro, do not try to reuse your scan order. Sudoku scanning is cell-first and unit-based. Kakuro scanning is run-first and sum-based. The habit you need to break is looking at individual cells.
:::

## Which is harder?

It depends on the person and grid. A small Kakuro with forced totals is easier than expert Sudoku; a large Kakuro with long mid-range runs can be harder than either. Arithmetic comfort favours Kakuro, pattern comfort favours Sudoku. Both avoid guessing; Kakuro lets you disprove a candidate by summing.

## Time characteristics

A 9×9 Sudoku typically takes five to twenty minutes; a 9×9 Kakuro ten to forty, because the arithmetic reasoning per cell is heavier.

Per cell, Kakuro is slower; per unit of insight, many solvers find it higher.

## Notation differences that matter

Sudoku solvers use candidate notation heavily — small digits in every cell corner. Kakuro solvers use it selectively, because combination knowledge often replaces per-cell candidates entirely.

:::mistake
Bringing full Sudoku candidate notation into Kakuro is the most common cross-over mistake. Writing nine candidates in every cell of a 9×9 grid creates a wall of pencil marks that hides the actual structure. In Kakuro most cells are resolved by their runs, not by per-cell candidate lists.
:::

## Which should you play?

- **Choose Kakuro** if you enjoy arithmetic, want a puzzle that gives immediate footholds, or are practising mental addition.
- **Choose Sudoku** if you enjoy pattern recognition, prefer pure logic without numbers, or want faster puzzles.
- **Do both** if you want to exercise different reasoning styles. They interfere less than you would expect.

## Which should you start with?

If you are new to both, start with whichever constraint feels natural. The first two sessions tell you more than any comparison can.

- **Start with Kakuro** if arithmetic is comfortable and you like a puzzle that hands you forced placements immediately. Open the [free Kakuro Solver](/) with a 7×7, or read a total in the [combination tables](/kakuro-combinations) and see whether the reasoning clicks.
- **Start with Sudoku** if you would rather hunt for patterns than add. Nothing here will be unfamiliar: rows, columns and boxes, no arithmetic.
- **If you already solve one**, try the other for a week before deciding. The unfamiliar constraint fades faster than people expect.

Whichever you pick, learn the rules first. [Kakuro rules](/learn/kakuro-rules) is short, and the [combination tables](/kakuro-combinations) remove the lookup that slows a first week.

## What to take away

Kakuro and Sudoku look alike and reason nothing alike. Sudoku is positional, Kakuro is arithmetic. Candidate-elimination discipline transfers; pattern techniques do not.

If you are crossing over from Sudoku, the fastest way to retrain your scanning is to solve a few grids with the [free Kakuro Solver](/) and read the step log — it will show you the run-first thinking that Sudoku never asks for. The [combination helper](/kakuro-combinations) gives you the arithmetic vocabulary Sudoku solvers are missing.`,

  "kakuro-vs-cross-sums": `If you have solved a "cross sums" puzzle and a Kakuro puzzle, you may have noticed they are the same thing. They are. This page covers the names, the history, and whether any rule differences actually exist.

Short answer: cross sums and Kakuro are the same puzzle type, and cross sums is simply the older English name.

## The names you will see

- Cross Sums
- Cross Addition
- Sum Crosswords
- Kakkuro
- Kakuro

All of them describe grids where runs of digits sum to printed clues with no repeats.

## Why the names diverged

Cross-sum puzzles appeared in American puzzle publications in the mid-twentieth century under names like Cross Sums and Cross Addition. The format spread through puzzle magazines without a single standardised name.

In Japan the puzzle was adopted and renamed, following the pattern used for many imported puzzles. The name Kakuro is generally understood as an abbreviation involving "to add across," though the exact etymology is debated among puzzle historians.

When Kakuro became internationally popular in the 2000s, the Japanese name travelled with it and "cross sums" became the retro name for the same puzzle.

## Are the rules identical?

In essentially all published versions, yes. The four rules are:

1. Fill white cells with digits 1 to 9.
2. Each across run sums to its clue.
3. Each down run sums to its clue.
4. No digit repeats within a run.

Variants exist — some children's versions restrict digits to 1 to 5, some use larger grids — but those are difficulty variants, not rule differences, and they appear under both names.

## A worked check

Take a two-cell run printed 4. In both Kakuro and cross sums, this must be 1 and 3. Not 2 and 2, because digits cannot repeat. Not 4 alone, because the run has two cells.

Take a three-cell run printed 7. In both, this is 1, 2, 4. There is no other way to pick three distinct digits summing to 7.

The reasoning is the same, the tables are the same, and the tables are published under both names.

:::tip
Because it is the same puzzle, older cross-sum books are a cheap source of practice puzzles. They are often discounted compared with anything labelled Kakuro, and the construction quality is identical.
:::

## The one place conventions can differ

Clue placement is consistent across publishers: upper-right for across, lower-left for down. But the *rendering* varies — some use a diagonal split line in the clue cell, others use corner positioning without a line.

The reading is the same either way. If you are transcribing from an unfamiliar source and the clues seem contradictory, check which number belongs to which direction before concluding the puzzle is broken.

:::mistake
Swapping the across and down totals is the single most common transcription error when working from an unfamiliar book. A grid with reversed clues will often look solvable but produce a contradiction halfway through. If a puzzle seems impossible, check the direction convention first.
:::

## Practical implications

Two minor ones:

**Searching for resources.** Searching "cross sums" will find older books and forum posts that "kakuro" will not, and vice versa. Try both when hunting for a specific puzzle or technique discussion.

**Buying books.** Older cross-sum collections are often cheaper and contain puzzles of identical construction. There is no quality difference attributable to the name.

## What does not transfer between the names

Nothing — genuinely. Every technique in this site's guides applies identically to cross sums, because the constraint structure is the same. If you can solve one, you can solve the other.

The vocabulary in these guides follows the Kakuro convention because that is what most current solvers search for.

## What to take away

Kakuro and cross sums are the same puzzle with different names. The rules, the combination tables and every technique are identical. Only the naming and some cosmetic clue-cell rendering differ.

If you want to see the equivalence directly, enter a cross-sum puzzle from an old book into the [free Kakuro Solver](/) — it will handle it exactly as it handles any Kakuro grid, because there is no difference to handle. The [combination helper](/kakuro-combinations) works on those puzzles too, since the arithmetic does not care what the book calls itself.`,

  "large-kakuro-grids": `A 15×15 Kakuro is not fifteen times harder than a 5×5. It is harder in one specific, manageable way: bookkeeping. Once you accept that, large grids become a discipline problem rather than a deduction problem.

Here is the workflow that makes them work.

## What actually changes with size

**More regions.** A large grid has independent clusters you can solve in any order. That is an advantage — it gives you somewhere to go when one region stalls.

**Longer runs.** More cells means longer runs on average, which means higher combination counts and weaker per-clue information.

**More candidate tracking.** The real cost. Holding candidates for a hundred-plus cells in your head is not feasible, so you need notation or a digital tool.

**Cascade risk.** One error propagates further before you notice it, because there are more cells between the mistake and the visible contradiction.

## A workflow that works

### Step one: sweep the whole grid for unique combinations

Do not start region by region. Sweep every clue once, place everything forced, and note where the dense clusters are.

### Step two: pick the densest cluster and work it to exhaustion

Dense clusters — many short runs meeting — produce the most placements per minute. Solve one until it stalls completely.

### Step three: move rather than push

This is the key discipline. On a small grid you can afford to grind a stalled region. On a large grid you cannot; the stalled region usually needs information from elsewhere.

### Step four: use pencil marks only where you need them

Full candidate notation on a 15×15 grid consumes enormous effort. Mark candidates only in cells where you are actively reasoning, and erase when resolved.

### Step five: validate at every cluster boundary

Before moving regions, check that all completed runs in the old region still sum correctly. Catching an error at a boundary is far cheaper than catching it after it has propagated.

:::tip
On anything 11×11 or larger, keep a separate sheet for assumptions. Once you start a contradiction branch on a big grid, the branch needs somewhere to live that is not the grid itself.
:::

## A worked example

You are solving an 11×11. You sweep the grid and find six forced placements, all in the top-left quadrant.

**Wrong move:** solve the top-left quadrant thoroughly, then move to the top-right.

**Right move:** place the six forced digits, then immediately re-sweep the *whole* grid. Those six placements will have changed the effective combination counts of every run that crosses them, which may have created new forced moves anywhere on the grid.

Only when a full re-sweep produces nothing do you commit to a region strategy.

### Why the re-sweep matters

On a 5×5 grid, a cascade is visible — you can see the whole board. On an 11×11, a placement in the top-left might create a unique combination in the bottom-right and you will simply never notice if you work region by region.

The re-sweep is the cheap insurance against that.

## The transcription problem

Most large-grid failures come from transcription, not deduction. Entering forty clues by hand produces errors at a predictable rate.

Digital tools help enormously. A validating solver checks the grid before searching and reports which run fails, which catches mistyped clues before you invest an hour. For a printed puzzle you are solving offline, do a validation pass with a calculator before starting: sum each run you have entered and compare against the clue.

:::mistake
Starting a large grid without validating the clues. A single mistyped total turns an hour of work into a dead end, and the contradiction usually surfaces far from the typo. Ten minutes of checking saves sixty minutes of wasted effort.
:::

## Knowing when to leave a region

A region is stalled when every cell in it has two or more candidates and no hidden singles exist. At that point more scanning produces nothing.

The signal: **if you have swept the region twice with no placement, it needs external information.** Move on.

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

Keep forced placements and tested assumptions visually distinct. On a large grid, a forgotten assumption becomes a lost hour.

## What to take away

Large grids are a bookkeeping challenge. Sweep globally, work dense clusters to exhaustion, move rather than grind, and validate at every region boundary. Use notation selectively but consistently.

You can test the workflow on any size up to 21×21 with the [free Kakuro Solver](/), which validates your clues before searching, and the [combination helper](/kakuro-combinations) lets you check a long run's possibilities without doing the arithmetic yourself.`,

  "kakuro-speed-tips": `Most solvers who get faster at Kakuro do not learn new techniques. They change how they scan. These are the habits that separate a four-minute solve from a twelve-minute one on the same puzzle.

Ten changes, roughly in order of impact.

## 1. Sweep uniques first, always

The single highest-yield habit. Before touching any cell, sweep every clue for unique combinations and place them all. A complete sweep takes thirty seconds and often resolves a third of an easy grid.

Solvers who "start somewhere" spend those thirty seconds staring at an arbitrary cell instead.

## 2. Scan runs, not cells

When no unique combinations remain, the productive scan is run-by-run, not cell-by-cell. For each run: what digits still need placing, and how many cells can hold each?

Cell-by-cell scanning finds naked singles. Run scanning finds hidden singles. On medium grids, hidden singles are more common.

## 3. Intersect at short crossings first

Not all crossings are equal. A cell where a two-cell run meets a three-cell run is far more constrained than a cell where two five-cell runs meet.

Prioritise by run length, shortest first.

## 4. Stop when a region stalls

If you have swept a region twice with no placement, leave. Continuing to stare is the most common time sink in Kakuro. New digits elsewhere will reduce candidates here.

## 5. Use subtraction on long runs

Do not enumerate combinations for a five-cell run. Add what is placed, subtract from the clue total, and check the remainder against the minimum and maximum for the empty cells. Five seconds instead of thirty.

## 6. Write digits only when forced

Every digit written on a hunch is a debt. The rule: write only for unique combinations, naked singles, hidden singles, or resolved contradiction chains.

## 7. Validate at region boundaries, not after every cell

Checking a whole region's sums after finishing it costs ten seconds. Checking after every placement costs far more in total and interrupts flow.

:::tip
Time yourself once a week, not every solve. Constant timing creates pressure that hurts learning. When you do time, note where the time went rather than just the total — a solve that took twelve minutes because of one five-minute stall is a different problem from twelve minutes of steady work.
:::

## 8. Keep your notation consistent

Mixing pencil marks, mental notes and margin scribbles produces errors. Pick one system and use it for the whole solve.

On paper: small digits in the corner for candidates, plain digits for placed. Digitally: candidates as notes, placed digits as entries.

## 9. Learn the complement symmetry

Every combination has a mirror: total *t* at length *n* mirrors to *10n − t* with each digit replaced by ten minus itself.

So two-cell 4 is 1,3 and two-cell 16 is 7,9. Knowing one gives you the other for free. This halves your recall burden.

## 10. Re-scan after every placement

Kakuro cascades. A placement at one end of the grid can create a unique combination three cells away. Place, then immediately re-check the two runs crossing that cell and their neighbours.

## A worked example of good versus bad scanning

Consider a 9×9 grid where a three-cell 7 sits in the bottom-right.

**Bad scan:** start top-left because that is where reading starts. Work across. Reach the bottom-right after four minutes and find the forced combination that would have placed three digits immediately, which would have changed the top-left scan entirely.

**Good scan:** sweep all clues for uniques in thirty seconds, find the 7, place its digits, and watch the grid rearrange around that information.

The difference is not intelligence or technique. It is scan order.

:::mistake
Reading a grid in reading order — left to right, top to bottom — is the most common scanning mistake. Clue value is not distributed evenly. The forced entries might all be in the bottom half, and reading order makes you find them last.
:::

## What good times look like

For a solver comfortable with hidden singles and intersection:

- 5×5 easy: under 2 minutes
- 7×7 easy: under 4 minutes
- 9×9 medium: 8–12 minutes
- 11×11 medium: 20–30 minutes

If you are consistently at double these, the bottleneck is usually scan order rather than technique knowledge. Practise the sweep-first habit specifically.

## The counter-intuitive one

Speed comes from slowing down at the start. The thirty-second unique sweep feels like a delay and is the largest single time saver available. Every intermediate solver who breaks a plateau breaks it there.

## What to take away

Speed is a scanning discipline, not a technique stack. Sweep for unique combinations before anything else, scan runs rather than cells, intersect shortest crossings first, and stop grinding stalled regions.

The [techniques guide](/kakuro-techniques) is the reference for what to scan for, and the [free Kakuro Solver](/) will show you the exact order a machine applies those techniques in. The [combination helper](/kakuro-combinations) removes the arithmetic delay from your scanning entirely.`,

  "kakuro-beginner-mistakes": `Nearly every failed Kakuro solve comes from a small set of habits. None of them are about intelligence or technique knowledge. All of them are fixable in a single session.

Here are the eight that account for most lost solves, with the fix for each.

## 1. Forgetting the no-repeat rule

The most common error by a wide margin. A run of three cells totalling 12 feels like it could be 4-4-4, and it cannot. Digits must be distinct within a run.

This mistake often shows up as a contradiction far from where it was introduced, which makes it hard to trace.

**The fix:** before writing any digit, check it against the other cells in both crossing runs. One second, every time.

## 2. Reading the clues backwards

Across is upper-right, down is lower-left. It is a universal convention and it is easy to reverse when transcribing quickly.

A grid with reversed clues will frequently look solvable but produce a contradiction. That is a distinctive symptom.

**The fix:** if a puzzle seems impossible, check the direction convention before anything else.

## 3. Skipping the validation pass

Entering clues without checking them wastes more time than checking would. A single mistyped total makes the whole grid unsolvable, and you will search for a while before concluding that.

**The fix:** use a solver that validates before searching and names the failing run.

## 4. Treating a candidate as a placement

Writing a digit because it is *possible* rather than because it is *required* is the deepest beginner error. It is also the most seductive, because it feels like progress.

**The fix:** only unique combinations, single candidates, hidden singles, and resolved branches justify writing a digit. Everything else is a note.

:::mistake
Writing a digit on a hunch and then reasoning from it is the error that most often turns a solvable grid into an impossible one. If you cannot state why a digit is there, erase it and start that branch again.
:::

## 5. Scanning cells instead of runs

Beginners look at individual cells and ask "what could go here?" Experienced solvers look at runs and ask "where must this digit go?"

Both questions are useful, but the second is more productive once candidate sets widen.

**The fix:** if you are stuck staring at cells, switch to runs.

## 6. Ignoring long runs

Long runs look intimidating because they have many combinations. In practice they are often the best source of exclusions, because their digit range is tightly bounded.

An eight-cell run has only nine possible totals. That is more constraint than it appears, and beginners skip it entirely.

**The fix:** when stuck, look at the longest run on the grid rather than the shortest. Counter-intuitive and usually right.

## 7. Not re-scanning after placements

Kakuro cascades. A placement at one end of the grid can create a unique combination three cells away.

**The fix:** after any placement, re-check the two runs crossing that cell, then their neighbours.

:::tip
A useful habit for the first week: after every placement, deliberately ask "what did that change?" Say it out loud if it helps. The cascade instinct is trainable and it is worth more than any combination table.
:::

## 8. Giving up on a region too early — or too late

Both errors exist. Leaving after one scan is premature; grinding a genuinely stalled region for ten minutes is equally wasteful.

**The fix:** sweep the region twice. If nothing appears, leave. If something appears on the second sweep, it was not stalled.

## A worked example of a cascade failure

Suppose you place a 4 in a three-cell run totalling 15. The run's combinations are 1,5,9 · 1,6,8 · 2,4,9 · 2,5,8 · 2,6,7 · 3,4,8 · 3,5,7 · 4,5,6.

With a 4 placed, you reason that the other two cells must sum to 11 — so 2,9 · 3,8 · 5,6. Good so far.

Then you place a 5 in one of them without checking whether 5 already appears in the perpendicular run. It does. You now have a duplicated digit, and the contradiction will surface eight moves later in a completely different part of the grid.

That is the whole failure mode: correct local reasoning, one skipped check, invisible until much later.

## The pattern behind all eight

Every mistake on this list is a failure of bookkeeping rather than reasoning. Kakuro's deductions are individually simple; the difficulty is tracking them accurately.

That is why the fix for most beginners is process, not technique.

## What to take away

The eight beginner mistakes are: forgetting the no-repeat rule, reading clues backwards, skipping validation, treating candidates as placements, scanning cells instead of runs, ignoring long runs, not re-scanning after placements, and misjudging when to leave a region.

Each has a one-line fix, and together they account for the overwhelming majority of lost solves.

The [how-to-solve guide](/how-to-solve-kakuro) sets out the process that avoids all of them, and the [free Kakuro Solver](/) enforces the validation habit automatically — it will tell you which run is wrong rather than letting you discover it twenty minutes later. The [combination helper](/kakuro-combinations) removes the guesswork from the check itself.`,

  "kakuro-practice-guide": `Twenty minutes a day is enough to move from hesitant beginner to confident solver in about a month. The structure matters more than the total time.

Here is a four-week plan, what to review after each session, and the plateaus you will hit.

## Why daily beats weekly

Combination recall is the bottleneck for most beginners, and recall improves with spaced repetition rather than volume.

Four weekly sessions of ninety minutes each produce noticeably worse recall than twenty minutes daily. The mechanism is simple: you re-encounter the same totals across more separate days, which is exactly what builds automatic retrieval.

## The four-week plan

### Week one: 5×5 and 6×6, untimed

**Goal:** rebuild the habit of scanning for unique combinations before anything else.

- Two grids a day, small.
- No timing.
- After each, note which technique resolved the most cells.

The point of week one is not speed. It is making the unique sweep automatic. If you finish the week and still find yourself starting "somewhere", repeat it.

### Week two: 7×7, light timing

**Goal:** add hidden singles to your scan.

- Two grids a day, 7×7.
- Note the time, but do not optimise for it.
- When stuck, stop and identify which technique *would* have worked rather than looking at the solution immediately.

Week two is where most solvers make their largest jump, because hidden singles unlock the middle of puzzles that week one could not finish.

### Week three: 9×9, alternating easy and medium

**Goal:** build intersection intuition.

- One grid a day, 9×9.
- Alternate difficulty so you are not always in the same mode.
- On medium grids, note how many placements came from intersection.

### Week four: mixed, including one large grid

**Goal:** consolidate and test endurance.

- 9×9 on weekdays, one 11×11 or larger at the weekend.
- Time the weekday grids only.

The large grid is not about difficulty; it is about discovering whether your notation discipline holds up.

:::tip
Two grids a day is the ceiling. A plan that requires four grids gets abandoned in week two; a plan that requires two survives. Completion matters far more than volume.
:::

## What to review after each session

One question is worth more than the solve itself:

**"Where did I first get stuck, and which technique would have unstuck me?"**

Checking a step log against your own attempt answers this precisely. You can see whether you missed a unique combination, a hidden single, or an intersection — and that pattern, repeated across sessions, tells you exactly what to practise.

Most solvers discover they have one specific blind spot rather than a general weakness. Finding it is worth more than another ten puzzles.

## A worked review example

You spend eleven minutes on a 9×9 and get stuck with six cells empty.

Looking at the step log, you find the solver's next move was a hidden single in a three-cell run with one empty cell — a digit that fit nowhere else.

You had been scanning cells for naked singles. The blind spot is "hidden singles in nearly complete runs".

That is a specific, actionable finding. Your next three sessions should involve deliberately checking every nearly-complete run before touching any cell.

:::mistake
Reviewing by looking at the solution rather than the reasoning. Seeing the finished grid tells you nothing about why you got stuck. The step log tells you exactly which technique you were missing at exactly which moment.
:::

## Common plateaus

**Plateau one: can finish easy grids but not medium.** Almost always hidden singles. Practise scanning runs rather than cells.

**Plateau two: can finish medium but slowly.** Almost always scan order. Practise the sweep-first habit and stop grinding stalled regions.

**Plateau three: can finish medium but not hard.** Usually intersection discipline — specifically, not prioritising short crossings over long ones.

**Plateau four: large grids take forever.** Notation. Start writing candidates on anything above 9×9.

## Building a habit that survives

The failure mode for practice plans is ambition. A plan that requires forty minutes daily gets abandoned in week two.

Three constraints that help:

- **Same time daily.** Habit formation beats motivation.
- **Two grids maximum.** Completion matters more than volume.
- **Stop while it is still enjoyable.** Finishing frustrated trains you to avoid the activity.

## After the first month

Once the four-week plan is complete, the useful structure changes. Rather than a fixed plan, work on one weakness at a time:

- A week of large grids to improve bookkeeping
- A week of hard puzzles to practise contradiction chains
- A week of speed runs on easy grids to sharpen scanning

Rotation beats grinding the same difficulty, because each mode exercises a different part of the skill.

## What to take away

Daily short sessions beat weekly long ones. Start without timing, add hidden singles in week two, build intersection intuition in week three, and test endurance in week four. Review the step where you got stuck, not the answer.

The [free Kakuro Solver](/) is built for exactly this kind of review — every step is labelled with its technique, so the answer to "what should I have seen?" is always available. The [combination helper](/kakuro-combinations) covers the recall side, which is what the first two weeks are really training.`,

  "printable-kakuro-puzzles": `A Kakuro grid that prints badly is a grid you will abandon. The difference between a good print and a bad one is almost entirely cell size and margin space, and both are controllable.

Here are the numbers that matter and how to hit them.

## The numbers that matter

**Cell size.** 22 to 26 mm per cell is comfortable for adult pencil work. Below 18 mm, clue legibility and candidate space both suffer noticeably. Below 15 mm, most solvers start making transcription errors.

**Clue font size.** The clue digits need to be readable at a glance while scanning. If you have to lean in to read a total, the print is too small — a common problem with dense grids scaled down to fit a page.

**Margin space.** Leave at least 15 mm of blank margin around the grid. Candidates go inside the cells, but scratch work needs somewhere too.

## Fitting a grid to paper

A4 and US Letter both give roughly 190 mm of usable width with standard margins. That sets the practical cell size:

| Grid | Cell size at 190 mm | Comfortable? |
|------|---------------------|--------------|
| 5×5 | 38 mm | Very |
| 7×7 | 27 mm | Yes |
| 9×9 | 21 mm | Yes |
| 11×11 | 17 mm | Marginal |
| 15×15 | 12.5 mm | No |

The implication is clear: anything above 11×11 needs landscape orientation, reduced margins, or a larger sheet. A 15×15 portrait on A4 will not be comfortable, whatever the print settings claim.

## Landscape for large grids

Rotating to landscape gives roughly 260 mm of usable width on A4, which brings a 15×15 grid to about 17 mm per cell — still tight, but workable.

Many published large-grid books use landscape or oversized formats for exactly this reason.

## Printing digital puzzles

If you are printing a grid from a web tool, check these before hitting print:

1. **Disable headers and footers.** Browser headers consume margin and often overlap the grid.
2. **Set scale to 100%, not "fit to page".** Fit-to-page silently shrinks grids.
3. **Use light grid lines.** Heavy black borders bleed at small sizes and make clue cells harder to read.
4. **Print in greyscale first** to verify the clue digits remain legible without colour.

:::tip
Print one test page before printing a twenty-puzzle set. Check that the clue digits are readable at arm's length and that you can write a small candidate digit in a cell corner without covering the clue. Those two checks catch almost every bad print.
:::

## Paper versus screen for practice

Paper advantages are real and specific:

- No notifications interrupting a candidate chain
- Unlimited scratch space
- Writing candidates by hand builds recall faster than tapping

Screen advantages are equally specific:

- Validation before you invest time
- Undo instead of erasing
- A hint at the specific cell where you are stuck

The practical combination: print for uninterrupted practice, use a solver for learning and checking. Trying to learn a new technique on paper is slower because you cannot see where your reasoning diverged.

:::mistake
Printing a puzzle without checking that the clue cells are distinguishable from play cells at the printed contrast. On a cheap mono laser printer, a dark grey clue cell can print almost black while a light one prints almost white, and the boundary between them disappears. Check one page first.
:::

## Making your own printables

If you want a set for a classroom or a holiday:

- Four 5×5 grids per A4 page is comfortable
- Two 9×9 grids per page requires landscape
- One 15×15 per page, landscape, with reduced margins

Include the puzzle number in a corner and a small solutions section at the back. Numbering matters more than it seems — you will want to refer to "grid 14" rather than "the one with the 24 across".

## Accessibility considerations

For solvers with reduced vision or motor control, large print is not a convenience, it changes what is possible. A 9×9 grid at 26 mm per cell fits on A3, and that format genuinely works where A4 does not.

If you are producing grids for a group, offering two sizes costs nothing and is the difference between participation and exclusion for some solvers.

## A worked sizing example

You want to print a 7×7 grid on A4 portrait with 15 mm margins each side.

Usable width: 210 − 30 = 180 mm. That gives 180 ÷ 7 ≈ 25.7 mm per cell — right in the comfortable range. At that size you can print two puzzles per page stacked vertically with room for a heading.

Now try an 11×11 on the same page: 180 ÷ 11 ≈ 16.4 mm per cell. That is below the 18 mm threshold. Either rotate to landscape (usable width becomes roughly 267 − 30 = 237 mm, giving 21.5 mm per cell) or use larger paper.

That arithmetic is worth doing before you print twenty pages.

## What to take away

Cell size drives usability: 22–26 mm for adults, and never below 18 mm if you want clean pencil work. Anything above 11×11 needs landscape or larger paper. Check contrast and readability on one test page before committing to a set.

The [combination helper](/kakuro-combinations) is worth keeping open in a browser while you solve on paper — it answers "what can this run contain?" faster than any printed table. And the [free Kakuro Solver](/) lets you check a printed puzzle for transcription errors before you start.`,

  "kakuro-for-kids": `Kakuro is genuinely good for children — it builds arithmetic fluency and careful reasoning at the same time — but only if the grid size and digit range match their level. A standard 9×9 will defeat most eight-year-olds, and that is a design problem, not a child problem.

Here is how to introduce it successfully.

## Why Kakuro works as a teaching puzzle

**It rewards verification.** A wrong digit produces a contradiction, not a mark from a teacher. Children discover for themselves that checking pays off.

**It builds number bonds.** Repeated exposure to "which two digits make 7" builds addition fluency far more pleasantly than worksheets.

**It teaches systematic thinking.** Listing possibilities, eliminating what cannot work, and confirming a result are transferable habits.

**It has a clear success condition.** The puzzle is solved or it is not. That clarity suits children who find open-ended tasks frustrating.

## Age bands and grid sizes

**Ages 6–7:** not yet. Wait until addition within 20 is fluent. Before that, the arithmetic load crowds out the logic and the activity becomes arithmetic practice with extra steps.

**Ages 8–9:** 4×4 grids using digits 1 to 5 only. Restricting the digit range is the key modification — it lowers the minimum and maximum sums and shrinks the combination sets.

**Ages 10–11:** standard 5×5 to 6×6 grids with digits 1 to 9. Most children handle these with a brief explanation.

**Ages 12+:** full difficulty range, sized to preference.

## How to introduce it

1. **Start with a single run.** Show a three-cell run totalling 6 and ask which digits could work. Let them discover that only 1-2-3 works.
2. **Add the no-repeat rule.** Show why 2-2-2 is not allowed. This is the rule children forget most often.
3. **Solve one small grid together**, thinking aloud. The value is in the reasoning being visible.
4. **Hand over a 4×4.** Let them work alone, and resist correcting. The contradiction is the teacher.

## A worked example for a first session

Use a 4×4 grid with digits restricted to 1–5.

Place one across run of two cells totalling 3 and one down run of two cells totalling 4, crossing at the top-left play cell.

- The across 3 must be 1 and 2.
- The down 4 must be 1 and 3.
- The shared cell is in both sets, so it is 1.

That single deduction is a complete lesson: the no-repeat rule, the idea of a forced total, and the idea of intersecting two constraints. A child who solves that one cell has done real reasoning.

:::tip
Do the first grid together and say your reasoning out loud, including the dead ends. Children learn more from watching an adult consider and reject a wrong idea than from watching a clean solve.
:::

## The modifications that help most

**Restrict the digit range.** A 4×4 using only 1 to 5 has much friendlier combinations. This is the single most effective adjustment.

**Pre-fill two or three cells.** Reduces blank-page anxiety without removing the reasoning.

**Use larger cells.** Children's handwriting is larger; 26–30 mm per cell is appropriate, which means a 4×4 fits easily on a page.

**Allow pencil.** Erasing is part of solving. Pen turns small errors into discouraging messes.

:::mistake
Solving the stuck cell for them. It feels helpful and it removes the only part of the activity that teaches anything. Ask a question instead: "which run is that cell in, and what does that run still need?"
:::

## What to watch for

**Frustration at the first contradiction.** Children often read a contradiction as failure. Reframe it: the puzzle is telling you where the mistake is, which is useful information.

**Skipping the sum check.** Children naturally want to move fast. The habit of checking a run's sum before moving on is worth establishing early.

**Over-helping.** The most common adult error, covered above.

## The arithmetic benefit

A child who solves three small grids a day is doing sixty to eighty additions daily, in a context where accuracy matters. That is meaningful volume, and it is far better tolerated than a worksheet because the puzzle provides the motivation.

The effect is specifically on number bonds — automatic recall of pairs summing to a target — which is the foundation for later arithmetic.

## What to take away

Start at eight or nine with a 4×4 grid using digits 1 to 5. Introduce one run at a time, make the no-repeat rule explicit, and resist solving stuck cells for them. Restrict the digit range before increasing grid size.

The [classroom guide](/learn/kakuro-in-the-classroom) covers group use and the [printable guide](/learn/printable-kakuro-puzzles) covers sizing. When a child is ready to move past small grids, the [free Kakuro Solver](/) is a good place to try a 7×7 together, since it explains each step as it goes.`,

  "kakuro-in-the-classroom": `Kakuro fits a specific niche in maths teaching: it makes arithmetic practice feel like a puzzle rather than an exercise. This guide covers formats that work in a real classroom and the differentiation that actually matters.

## What Kakuro teaches

**Number bonds.** Constant use of "which digits sum to this total" builds automatic recall of addition facts.

**Systematic listing.** Enumerating the combinations for a total is a concrete introduction to organised counting.

**Logical elimination.** Ruling out what cannot work, and understanding why, is the foundation of proof.

**Verification habits.** A run that does not sum correctly is a self-correcting signal. Students learn to check without being told.

**Persistence.** Kakuro rewards staying with a problem past the point where it stops being immediately easy.

## Four formats that work

### The ten-minute starter

One 5×5 grid at the start of a lesson. Students work individually for eight minutes, then compare approaches for two.

The comparison is the valuable part. Different students find different first moves, and articulating why a move is valid is where reasoning becomes explicit.

### The paired solve

Two students share one grid, alternating placements and explaining each one aloud before writing. The verbalisation requirement forces reasoning to be conscious.

This format is particularly effective for students who can solve but cannot explain.

### The differentiated set

Prepare three grids at different difficulty levels on the same concept. Students choose a starting level and move up when ready.

Differentiation by grid size works better than differentiation by clue count, because size affects bookkeeping load rather than reasoning difficulty.

### The error hunt

Give students a completed grid with exactly one error and ask them to find which run is wrong. This teaches verification directly and is faster than a full solve.

## A worked classroom example

Give a group a 4×4 grid using digits 1–5, with a two-cell across run of 5 crossing a two-cell down run of 6.

Ask: "what can the shared cell be?"

- The across 5 is 1,4 or 2,3 — so the shared cell is 1, 2, 3 or 4.
- The down 6 is 1,5 or 2,4 — so the shared cell is 1, 2, 4 or 5.
- Intersect: 1, 2 or 4.

Then ask what would happen if the shared cell were a 5. The across run cannot contain 5, so it is impossible. That is a complete, rigorous elimination a nine-year-old can produce.

:::tip
Ask "what can it NOT be?" rather than "what is it?" for the first few minutes. Elimination is easier to articulate than placement, and it is the reasoning the puzzle actually rewards.
:::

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

:::mistake
Using Kakuro as a reward only for fast finishers. The students who most benefit from systematic reasoning practice are usually the ones who finish other work slowly. Rotate the activity across the whole class rather than reserving it for the quick ones.
:::

## Common classroom problems

**"I'm stuck."** Respond with a question rather than a digit: "which run is that cell in, and what digits could that run use?" Nine times in ten the student finds the move.

**Students who fill cells by guessing.** Redirect to combinations explicitly. Ask what totals the run could have.

**Mixed ability in one room.** Use the three-grid set. Fast finishers move up; struggling students are not visibly behind.

**Time pressure.** Kakuro does not compress well. A grid interrupted halfway is frustrating rather than instructive, so size the puzzle to the time available rather than the other way round.

## Materials you will need

Print grids at 22–26 mm per cell. Anything smaller produces transcription errors that obscure the reasoning. Pencil, not pen — erasing is part of the process.

A visible combination reference helps early on. A projected table works better than memorisation for the first few sessions.

## Age and curriculum fit

The sweet spot is roughly ages 9 to 13, where addition is fluent but algebraic reasoning is still developing. Kakuro's system of constraints and eliminations is a useful concrete precursor to that reasoning.

## What to take away

Kakuro works best as a recurrent ten-minute element — a starter, a rotation activity, an error hunt — rather than as the main content of a lesson. Restrict the digit range before increasing grid size, and assess the reasoning rather than the answer.

The [kids guide](/learn/kakuro-for-kids) covers age-appropriate introduction and the [printable guide](/learn/printable-kakuro-puzzles) covers sizing for group printing. If you want a grid for a demo, the [free Kakuro Solver](/) will generate the step-by-step reasoning you can show to a class, and the [combination helper](/kakuro-combinations) makes the arithmetic visible.`,

  "history-of-kakuro": `**Kakuro is a grid puzzle: white cells hold digits 1–9, each horizontal or vertical run must add to its printed clue, and no digit repeats within a run.** The puzzle is American in origin and became globally known under its Japanese name. The [rules page](/learn/kakuro-rules) states the rules in full.

Kakuro is a mid-twentieth-century puzzle that became internationally famous under a twenty-first-century Japanese name. The timeline is short, and the interesting part is why the renaming mattered so much.

## The origins: cross sums

Cross-sum puzzles appeared in American puzzle publications in the mid-1900s. Publishers used various names: Cross Sums, Cross Addition, Sum Crosswords.

The format had no single credited inventor in the way Sudoku is often traced to Howard Garns. It emerged as a variation on the crossword and the magic square rather than as a discrete invention.

The rules were essentially identical to modern Kakuro, minus the naming.

## The Japanese renaming

The puzzle arrived in Japan through puzzle magazines, where it was given a Japanese name. The popular explanation is that "Kakuro" abbreviates a phrase meaning roughly "to add across", though the exact etymology is debated and different sources give different accounts.

What is not uncertain is the effect: the Japanese name, shorter and easier to market, travelled internationally far better than "cross sums".

## The international boom

Sudoku's international explosion around 2004–2005 created a market for number-logic puzzles generally. Publishers looking for the next Sudoku found Kakuro, already popular in Japan, and launched it into Western markets under its Japanese name.

The timing was fortunate. Kakuro had the two properties publishers needed: unfamiliar enough to feel new, and systematic enough to be generated in volume with dependable difficulty grading.

By the late 2000s, Kakuro appeared in most major newspaper puzzle sections and in dedicated books.

## Why it persisted when other formats did not

Most Sudoku-adjacent puzzles launched in that period faded. Kakuro persisted for a specific reason: **it produces more resistance than Sudoku at the same perceived difficulty.**

A 9×9 Sudoku takes five to fifteen minutes. A 9×9 Kakuro takes ten to forty. That longer engagement makes it stickier with committed solvers, which sustained the book market after the newspaper boom subsided.

It also has a higher skill ceiling. Combination recall improves measurably with practice, which supports a visible progression from beginner to expert.

:::tip
If you are interested in puzzle history, the crossover period is the most interesting part: the same grids appearing under two names in the same decade, with no rule difference at all. Old puzzle magazines from the 1970s and 1980s are the best window into it.
:::

## A tiny worked example of why the format endured

Take the simplest possible Kakuro clue: a two-cell run printed 3.

Any solver, from any country, at any point in the puzzle's history, derives 1 and 2 immediately. No vocabulary, no cultural knowledge, no convention beyond the four rules.

That property — total comprehensibility from four lines of rules — is why the puzzle translated so cleanly across languages and markets. Sudoku has it too, and it is the quality that separates formats which travel from formats which do not.

:::mistake
Assuming the puzzle has one definitive origin story. Cross-sum puzzles evolved in several places at once, and the "invented by X in year Y" framing is more satisfying than it is accurate. The naming history is better documented than the invention history.
:::

## The digital era

Kakuro translated well to digital because the arithmetic is checkable. A digital grid can validate a run instantly, undo a mistake, and explain a deduction — capabilities a paper grid cannot offer.

That is why the format survives strongly in apps and web tools while many comparable puzzle types did not. The puzzle's structure is unusually well suited to explanation, which is exactly what a solver can provide.

## What the history tells us

Two things worth taking from it.

**Names matter more than origins.** The puzzle is American in origin and Japanese in branding, and the branding is what made it international. Cross sums is the same puzzle and a far less searched term.

**Format longevity is linked to explainability.** Puzzles that can be explained have an advantage in a digital environment, because explanation is what turns a solver into a learning tool. Kakuro's combination structure is unusually explainable.

## What to take away

Cross-sum puzzles emerged in American puzzle publications in the mid-twentieth century and were renamed and popularised internationally as Kakuro decades later. The rules never changed; the name did, and the name is what made it global.

The [rules page](/learn/kakuro-rules) covers the rule set in full, and the [cross sums comparison](/learn/kakuro-vs-cross-sums) covers the naming question in more detail. If you want the solving side rather than the history, the [free Kakuro Solver](/) will show you the reasoning the puzzle has always rewarded.`,

  "best-kakuro-apps": `A native app and a web solver solve the same puzzle, but they are good at different things. The right choice depends on whether you want to play or to learn.

Here is an honest split of what each does well.

## What native apps do well

**Offline play.** No connection needed once installed. For commutes and flights, this is decisive.

**Touch-first input.** Well-made apps have digit pads designed for thumbs, with fast entry and immediate correction.

**Notification reminders.** For solvers building a daily habit, an app reminder is more effective than a bookmark.

**Persistent local save.** Mid-puzzle state survives the app being closed, without any account.

## What native apps do poorly

**Explanation.** Most apps return the answer, not the reasoning. A hint feature typically reveals a digit rather than naming the technique.

**Combination reference.** Few apps expose combination tables, and fewer let you query a specific length and total while solving.

**Validation before searching.** Most apps do not tell you that your entered clues are contradictory before you attempt a solve, which wastes time.

**Cross-device continuity.** Without an account, progress does not transfer.

## What a web solver does well

A browser-based solver specialises in the things native apps neglect:

- Step-by-step explanation with the technique named at each step
- Live combination analysis for any run you select
- Validation that catches contradictory clues before searching
- Photo import with a correction step before solving
- No installation — works on any device, including ones you do not own

The trade-off is that a web app needs a connection for anything beyond the core solve, and browser storage is less durable than local app storage.

## Choosing by use case

**Commuting, poor signal, want to play:** native app.

**Learning techniques, want to understand why:** web solver.

**Checking a puzzle from a book or newspaper:** web solver, because validation catches transcription errors before you invest time.

**Daily habit with reminders:** app for the reminder, web for the [daily puzzle](/daily-kakuro) when you want a shared leaderboard.

**Mixed:** both. They are not in competition; the use cases barely overlap.

## A worked comparison

You are on a train with no signal and a 9×9 from a puzzle book.

- **App:** you enter the clues, get a grid to write in, and solve it yourself. Full functionality.
- **Web solver:** the core solve still works in a loaded tab, but saving and stats do not.

Now you are at a desk, stuck on a three-cell run totalling 8 and unsure whether 2 can appear.

- **App:** probably no help at all.
- **Web solver:** select the cell, see the combinations and the excluded digits, and understand why.

Same puzzle, different questions.

:::tip
Check one thing before installing any Kakuro app: does it validate clue entry? Enter a deliberately contradictory pair of totals and see whether it warns you. An app that silently fails on a bad grid will cost you more time than it saves.
:::

## What to check in an app before installing

- Does undo go back more than one move?
- Does it show the current run's remaining sum?
- Does it validate clue entry, or silently fail on contradictory grids?
- Is the digit pad sized for thumbs, or does it require precise tapping?
- Does it work offline for solving, or only for loading?

The last one is where apps vary most and matter most.

:::mistake
Judging a puzzle app by its puzzle count. Hundreds of generated puzzles of the same shape is not more value than fifty well-constructed ones — and a large library usually means the grids were generated without careful difficulty grading. Look at the difficulty spread, not the number.
:::

## The privacy consideration

Many free puzzle apps monetise through aggressive advertising, which interrupts a solving flow badly. A Kakuro solve is a long uninterrupted chain of reasoning; an interstitial at minute twelve destroys it.

If you are choosing a free app, check whether ads appear mid-puzzle. If they do, that is a genuine reason to prefer a paid version or a web tool.

## The honest summary

Native apps are better at playing. Web solvers are better at learning. If you already know the technique ladder and want to solve on a train, an app is the right tool. If you are still building the skill, the step explanations on a web solver will teach you more in a week than an app's hint button will in a year.

## What to take away

Apps win on offline play and touch input. Web solvers win on explanation, validation and combination analysis. Most solvers are best served by both, used for different purposes.

The Kakuro Solver is built for the learning side — every step labelled, every clue validated — and the [combination helper](/kakuro-combinations) covers the arithmetic lookup that apps almost never provide. For the evaluation criteria that matter when comparing solvers specifically, see [what to look for in a Kakuro solver](/learn/best-kakuro-solvers).`,

  "best-kakuro-solvers": `Most Kakuro solvers do the same thing: you enter a grid, it returns a completed grid. The differences that matter are all in what happens around that core — validation, explanation, and input methods.

Here are the five features that actually separate them.

## 1. Clue validation before solving

A good solver checks that the entered grid is well-formed before searching: run lengths within one to nine, totals within the valid range for their length, no contradictory crossings.

A bad solver searches anyway and reports "no solution" without telling you which clue is wrong. On a hand-transcribed 11×11, that is the difference between a thirty-second fix and a forty-minute hunt.

**What to look for:** specific error reporting that names the cell or run that failed.

## 2. Step-by-step explanation

The single most important feature for learning. A solver that shows each placement with the technique and the numbers involved turns a solve into a worked example.

**What to look for:** per-step labels, the ability to jump to a specific step, and explanations that name the run and clue rather than just the digit.

## 3. Combination analysis

Given a selected run, show the valid digit sets, the count, which digits are always included, and which are excluded.

**What to look for:** live updating as you edit the grid, and coverage of all lengths from two to nine.

## 4. Input validation and undo

Digit entry must reject duplicates within a run immediately, or at least flag them. Undo must go back more than one move.

**What to look for:** visual indication of a conflicting entry, not silent acceptance.

## 5. Photo import with correction

Useful for puzzles from books and newspapers. The critical part is the correction step — automatic parsing is imperfect, and a solver that does not let you fix the parsed grid is worse than manual entry.

**What to look for:** an editable preview before solving, not a direct solve from the photo.

## A worked evaluation

Here is how to tell three solvers apart in two minutes.

Enter the same 7×7 grid into each, with one clue total deliberately wrong — say a three-cell run printed as 30 instead of 13.

- **Solver A** reports "no solution". No further information.
- **Solver B** highlights the run and says a three-cell run cannot total 30.
- **Solver C** asks whether you meant 13, since that is the nearest valid total.

Solver A wastes your time. Solver C is the one you keep. That single test tells you more than any feature list.

:::tip
Run the deliberately-wrong-clue test on any solver before you trust it. It takes thirty seconds and immediately reveals whether the tool validates input or just fails silently. The best tools name the specific run that is impossible.
:::

## What is not worth paying for

**Solve speed.** Every solver is fast enough. A 21×21 grid solves in well under a second on any modern device.

**Extra grid sizes.** Any well-built solver handles 21×21. Size limits are artificial.

**Themed skins.** Cosmetic.

## Free versus paid, honestly

The core solve should be free — it costs almost nothing to run, and gating it produces no goodwill. The part that genuinely costs money to operate is photo import, because reading a puzzle from an image calls a paid model. That is the only feature a fair site should ever meter, and even then generously.

Unreasonable gating: putting the solution itself behind a paywall, truncating the step log, or limiting solves per day. Those are artificial limits on something that costs nothing to serve.

:::mistake
Assuming a paid solver is better than a free one. The expensive part of a solver is the validation and explanation logic, not the serving cost. Plenty of free tools do both well, and plenty of paid ones return a bare grid.
:::

## What this site does

For transparency, since this is a comparison page: the [solver here](/kakuro-combinations) validates before solving with specific error reporting, shows every step with its technique, provides live combination analysis for any selected run, and offers photo import with a mandatory correction step. Everything is free — the full step log, every grid size to 21×21, and unlimited practice. The site is paid for by advertising and by readers who choose to sponsor it.

## How to evaluate any solver in two minutes

1. Enter a valid grid with one intentionally wrong clue total. Does it tell you *which* run is wrong?
2. Solve a small grid. Does it explain the steps, or only show the answer?
3. Enter a duplicate digit in a run. Does it warn you?
4. Select a cell. Does it show the combination analysis for that cell's runs?
5. Try the grid on a phone. Is the digit pad usable with a thumb?

Five checks, two minutes, and you will know whether the tool teaches you anything.

## What to take away

The difference between solvers is not the answer. It is everything around the answer: whether you learn from the solve, whether your errors get caught before they cost you time, and whether the interface works on the device you actually use.

The [solver tour](/learn/kakuro-solver-guide) covers the controls on this site, and the [combination helper](/kakuro-combinations) is usable standalone if you only want the tables. If you are comparing apps rather than web tools, the [apps guide](/learn/best-kakuro-apps) covers that case separately.`,

  "kakuro-difficulty-explained": `Kakuro difficulty labels are inconsistent across publishers, and grid size is the weakest signal anyone uses. This page explains what actually distinguishes an easy puzzle from a hard one, and how technique-based rating works.

## The four factors that matter

### 1. Technique depth required

The strongest predictor by a wide margin.

- Solvable with unique combinations only → easy
- Requires hidden singles → medium
- Requires intersection chains → medium to hard
- Requires contradiction chains → hard to expert

A puzzle that needs a contradiction chain is hard regardless of size. A 5×5 that needs one is harder than a 9×9 that does not.

### 2. Starting information

How many forced moves exist at the start?

A grid with several unique combinations gives immediate footholds. A grid with none forces candidate work from move one, which is a different and slower experience.

Publishers who want a gentle puzzle ensure at least a handful of forced openings. Publishers who want difficulty remove them deliberately.

### 3. Run length distribution

Short runs (two to three cells) generate forced digits because their combination counts are small. Long runs (five or more cells) generate exclusions because their combination counts are large.

- Many short runs → easier
- Dominated by long runs → harder
- Mixed → medium

This is why two grids of identical size can differ dramatically.

### 4. Combination rarity of the chosen totals

A setter controls difficulty by choosing clue totals. Using extremes and near-extremes makes a grid easy. Using mid-range totals with high combination counts makes it hard even with the same layout.

## A worked comparison of two identical grids

Take the same 7×7 layout with the same black-cell pattern. Then change only the clue totals.

**Version A:** the setter uses the minimum or maximum total wherever possible. A two-cell run becomes 3 or 17; a three-cell becomes 6 or 24. The grid practically solves itself — most runs are forced on sight.

**Version B:** the same runs use mid-range totals. The two-cell becomes 10, the three-cell becomes 15. Nothing is forced, and every cell needs candidate work.

Same layout. Same size. Completely different puzzles. That is why "7×7 medium" tells you almost nothing on its own.

:::tip
When choosing a puzzle, glance at the clue totals before anything else. Many extremes (3, 4, 16, 17, 6, 24) means an easy grid. Almost all mid-range totals means a hard one, whatever the label says.
:::

## The factors people overrate

**Grid size.** Larger grids are harder to *track*, not harder to *reason about*. A dense 15×15 with many short runs is often easier per move than a compact 7×7 with only long runs.

**Number of clues.** More clues does not automatically mean easier — it depends which totals were chosen. Ten unhelpful clues can be harder than six forced ones.

**Visual density.** A grid that looks busy is not necessarily hard. It may simply have many short runs, which is easy.

## How technique-based rating works

Rather than measuring size, a solver can rate difficulty by tracking which techniques a solve actually required:

- **Easy:** resolved by unique combinations and naked singles
- **Medium:** required hidden singles or intersection reasoning
- **Hard:** required at least one branch point
- **Expert:** required multiple branch points

That is a technique-depth measure rather than a size measure, and it is far more useful for choosing what to practise. A 9×9 rated easy will genuinely be easy; a 7×7 rated expert will genuinely require advanced technique.

:::mistake
Choosing practice puzzles by size alone. If you want to practise hidden singles, a compact 9×9 rated medium will teach you more than a sprawling 15×15 rated easy — the latter is bookkeeping practice, not deduction practice.
:::

## Matching practice to rating

If you are building skill, use the rating rather than the size:

- **Practising unique-combination spotting:** easy grids of any size
- **Practising hidden singles:** medium grids
- **Practising intersection:** medium grids with long runs
- **Practising branch discipline:** hard grids

Choosing by size and ignoring the rating is the most common reason practice feels unproductive.

## Why publishers disagree

Different publishers rate by different measures. Some use grid size alone, some use solve time in testing, some use technique depth. None are wrong, but they are not comparable across publishers.

A "hard" 9×9 from one publisher may be easier than a "medium" 9×9 from another. The rating is only meaningful relative to that publisher's own scale.

## What to take away

Difficulty comes from technique depth, starting information, run length distribution and combination rarity — not from size. Publishers disagree because they measure different things. Trust a technique-based rating over a size-based one.

The [hardest puzzles guide](/learn/hardest-kakuro-puzzles) covers what makes a grid genuinely difficult, and the [techniques guide](/kakuro-techniques) explains the techniques that map to each tier. The [free Kakuro Solver](/) rates by technique depth, so you can check whether a grid is really as hard as its label claims.`,

  "kakuro-solver-guide": `This is a short tour of every control on the solver page, in the order you will use them. It should take about two minutes to read and then you can get on with the puzzle.

## Entering a grid

**Grid size.** Use the size selector at the top left. Sizes run from 5×5 to 21×21. Changing size resets the grid, so choose before entering clues.

**Clue cells.** Black cells hold up to two totals. Click the upper-right area to enter the across total, and the lower-left to enter the down total. Valid totals are 3 to 45, and the field rejects anything outside that range.

**White cells.** Select a cell and type a digit 1–9, or use the digit pad below the grid. Pressing the same digit again clears it.

**Keyboard.** Arrow keys move the selection. Digits place. Backspace clears. Escape deselects. This is much faster than tapping for desktop use.

## Checking the grid

The solver validates continuously. Two things are checked:

1. **Clue validity.** Every run's total must be reachable given its length. A two-cell 2 or a three-cell 30 is rejected immediately.
2. **Contradictions.** If a cell's across run and down run have no digit in common, the cell is flagged.

Invalid cells appear with a red outline, and the specific problem is named below the grid. Fixing the named run resolves it — you do not need to hunt.

This validation is the main reason to enter clues here rather than solving on paper first: a mistyped total is caught in a second rather than after twenty minutes of work.

## Solving with the solver panel

Press **Solve**. The solver searches for a solution and, once found, generates a step log describing how it got there.

If no solution exists, you get a specific message rather than a generic failure. The most common causes are a mistyped clue total and reversed across/down assignment.

## Stepping through the solution

Once solved, the step panel appears on the right.

- **Previous / Next** move one step at a time.
- **Play** steps through automatically at about one second per step.
- **Clicking any step** in the list jumps to it.

Each step names the technique and the numbers involved: which cell, which run, which clue total. That is the point of the tool — a solved grid alone teaches nothing, but a sequence of justified deductions is a worked example.

:::tip
Read the first five steps of every solve before you close it. Most of what makes a grid hard is in the opening phase, and the opening is where the technique choice matters most.
:::

## Combination analysis

Select any white cell and the combination panel shows:

- The across run's length and total, with its valid digit sets and count
- The down run's figures, the same way
- Which digits appear in every combination for each run
- Which digits appear in none

This is the feature most useful for learning. It answers "why can this cell not be 7?" directly, rather than requiring you to derive it.

## A worked first session

1. Load the default 9×9 grid, which is pre-filled with a valid puzzle.
2. Press Solve.
3. Step through the first five steps and read each explanation.
4. Select a cell mid-solve and look at the combination panel to see why its candidates are what they are.
5. Then clear the grid and enter a puzzle of your own from a book.

That sequence takes about five minutes and covers every feature you will use regularly.

:::mistake
Using the solver to get an answer before attempting the puzzle yourself. The step log is valuable after a genuine attempt — it shows you exactly where your reasoning diverged — and nearly worthless before one. Attempt first, then compare.
:::

## Saving and sharing

**Share** produces a URL encoding the clue grid. Anyone opening it sees your puzzle ready to solve. Useful for sharing a puzzle from a book with someone else.

**Save** stores the grid to your account so you can resume it later. Saved puzzles appear on your [stats page](/stats). An account is only needed for saving, stats and streaks — solving never requires one.

## Importing from a photo

**Import from photo** accepts an image of a printed puzzle. The model transcribes the clue cells, and you get an editable preview before anything is solved.

The correction step is mandatory by design. Automatic transcription of small printed clue digits is imperfect, and a solver that silently solves a misread grid is worse than useless. Check the preview against the original, fix anything wrong, then apply.

## Difficulty and stats

After solving, the stats panel shows elapsed time, step count, and a difficulty rating derived from the techniques the solve actually required. The rating is technique-based rather than size-based, so a 9×9 can be rated easy and a 7×7 expert.

If you are signed in, solves are recorded and appear on your [stats page](/stats), with personal bests, streaks and a difficulty breakdown. Daily puzzle results appear on the [leaderboard](/leaderboards).

## What to take away

Enter clues in the black cells, digits in the white cells, and press Solve. Read the step log rather than just the answer. Use the combination panel when a cell puzzles you, and share the URL when you want someone else to try the same grid.

The [combination helper](/kakuro-combinations) is the standalone version of the analysis panel if you only want to look up totals, and the [techniques guide](/kakuro-techniques) is the reference for anything the step log labels that you have not seen before.`,
};
