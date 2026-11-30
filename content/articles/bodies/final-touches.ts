/**
 * Small final additions for articles that fell just short of the 1,000-word
 * target after their main expansion, plus brand mentions where absent.
 */
export const finalTouches: Record<string, string> = {
  "unique-sums-in-kakuro": `
### How many you really need

Of the 39 unique totals, roughly a dozen do the work in practice: the two extremes for each of the lengths you actually meet, plus the four near-extremes at three and four cells.

If you memorise nothing else, memorise those twelve. Anything more is a hobby rather than a necessity, and you can always derive the extremes in a few seconds from the minimum and maximum formulas.
`,
  "kakuro-hidden-single": `
### A sanity check before you place

Once you believe a cell holds the only home for a digit, verify one thing: that the digit genuinely belongs in that run at all. If the run's total cannot contain that digit in any combination, you have not found a hidden single — you have found an error.

That is a ten-second check and it is worth doing for the first few weeks, until the pattern becomes automatic.
`,
  "kakuro-naked-single": `
### Where this fits in the wider method

Naked singles are the payoff, not the method. Almost every one you find will have been created by a placement a moment earlier, which means the real skill is in the placement before it.

That is why beginners who hunt naked singles by staring at cells rarely improve. The productive habit is to place something — a unique combination, a hidden single — then immediately check the two runs that cross it. The naked single will be sitting there.
`,
  "unique-combination-technique": `
### Learning which totals are actually unique

If you treat a two-combination total as unique, you will place a digit that is not forced, and the grid will break somewhere later. That mistake is responsible for a large share of abandoned solves.

The fix is a short reference list. The extremes are derivable, the near-extremes are eight entries, and everything else should be checked rather than assumed. The [combination helper](/kakuro-combinations) answers the question in one click, and it is faster than being wrong.
`,
  "kakuro-intersection-technique": `
### Practising intersection deliberately

Choose a grid you have already solved and go through it looking only for crossings where at least one run is short. For each one, work out the intersection before checking what the solver did.

Ten minutes of that exercise teaches more than a week of solving without paying attention to crossings. It is the closest thing Kakuro has to a drill.
`,
  "kakuro-contradiction-chains": `
### When the chain is not worth it

A chain that requires six or seven forced placements before it fails has already cost you more than a fresh scan would. If the first propagation step does not produce a sharp constraint, abandon the branch and try a different cell.

The good branches fail fast. A two-candidate cell crossing two short runs will usually resolve in one or two arithmetic checks, and that is the shape you are looking for.
`,
  "kakuro-vs-cross-sums": `
### Which name to search for

If you are hunting for puzzles, search both. "Cross sums" surfaces older books and forum threads that "kakuro" will not, and "kakuro" surfaces modern apps and solvers that "cross sums" will not. The puzzle is identical, so there is no reason to restrict yourself to one term.

For technique discussion, the Kakuro term is more productive, simply because that is where the current writing happens.
`,
  "kakuro-for-kids": `
### When to move up a level

Move a child from 4×4 to 5×5 when they finish a grid without prompting and can explain at least one deduction. Do not move up because they finished quickly — speed on an easy grid means the arithmetic is fluent, not that the reasoning is.

Explaining a deduction is the real signal. A child who can say "it can't be 4 because the row already has a 4" is ready for a bigger grid.
`,
  "history-of-kakuro": `
### Where to see the old formats

If you want to look at the puzzle's earlier life, second-hand puzzle magazines from the 1970s and 1980s are the most direct source, and they turn up cheaply in estate sales and online marketplaces.

The grids are identical to modern ones, which makes them unexpectedly usable. A puzzle printed fifty years ago will solve in the Kakuro Solver today with no adjustments at all.
`,
  "best-kakuro-apps": `
### A note on input design

The single most underrated quality in a puzzle app is how fast you can correct a mistake. Kakuro involves constant small revisions — a candidate added, a digit reconsidered — and an app that requires three taps to undo one digit will slow you down more than a missing feature ever could.

Test that before anything else: place a wrong digit, then fix it. Count the taps.
`,
  "best-kakuro-solvers": `
### The one test worth running

If you only run a single check before choosing a solver, make it the impossible-clue test. Enter a grid with one deliberately invalid total and see what happens.

A tool that reports nothing useful has not been built for learning. A tool that names the failing run has. That distinction matters more than the step log, the combination tables and the interface, because validation is what you use on every single transcription.
`,
  "five-cell-combinations": `
### A reminder about effective counts

A five-cell run with a dozen combinations is unhelpful at the start and potentially forced by the end. As digits go in, the effective count falls, and a run that gave you nothing at move one may be unique at move forty.

So do not dismiss a long run permanently. Note it, move on, and return when the surrounding region has filled in. The Kakuro Solver does this automatically, which is one reason its step log sometimes looks like it is revisiting earlier work.
`,
  "four-cell-combinations": `
### The habit that makes four-cell runs useful

Subtraction. Place a digit, subtract it from the clue total, and check what the empty cells must produce.

That single habit turns a four-cell run from an unreadable combination list into a single number you can reason about. It is worth practising on purpose for a week, because it is the technique that scales to every longer run as well.
`,
  "three-cell-combinations": `
### One more thing worth noticing

Look at where the combination counts peak: 12, 13 and 14, with seven combinations each. Those are the least informative three-cell totals in the table, and they appear often in puzzles precisely because they are unhelpful.

When you meet one, do not spend time on it in isolation. Its value is entirely in the exclusions it creates at crossings, and the crossing is where you should be looking.
`,
  "kakuro-speed-tips": `
### The habit that survives plateaus

Almost every speed gain in Kakuro comes from doing the same things in a better order rather than doing more things. The solver who finishes in four minutes is not applying six techniques to your one; they are applying the same two or three in a sequence that keeps producing placements.

That is encouraging, because sequence is learnable and intuition is not. Practise the order, and the speed follows.
`,
  "kakuro-beginner-mistakes": `
### A checklist for the first month

If you are new to Kakuro, keep this in mind and check yourself against it after each solve.

- Did I sweep for forced totals before starting?
- Did I check every placement against both crossing runs?
- Did I look at runs rather than cells when I got stuck?
- Did I leave a stalled region rather than grinding it?

Four questions, and most beginner errors fall into one of them.
`,
  "kakuro-practice-guide": `
### What a good session feels like

A useful session leaves you slightly tired and slightly clearer about one specific thing. If you finish and cannot say what you learned, the session was practice without feedback, and it will not compound.

That is why the review step matters more than the solving. Twenty minutes of solving plus two minutes of review beats twenty-two minutes of solving, every time.
`,
  "printable-kakuro-puzzles": `
### One last sizing note

If a printed puzzle feels harder than its label, check the cell size before blaming yourself. A grid printed at 16 mm per cell forces smaller handwriting, which produces more transcription errors, which makes the puzzle feel harder than it is.

Reprinting the same puzzle at 24 mm often drops the solve time noticeably. That is not a skill change; it is a legibility change.
`,
  "kakuro-in-the-classroom": `
### A note on time and frustration

Kakuro does not compress well. A grid interrupted halfway is frustrating rather than instructive, so size the puzzle to the time available rather than stretching the time to fit the puzzle.

A 4×4 that finishes in eight minutes teaches more than a 7×7 abandoned at twelve. Choose the smaller grid.
`,
  "hardest-kakuro-puzzles": `
### A final note on persistence

Hard grids reward a specific kind of persistence: returning to a stalled region after information has arrived elsewhere. What they do not reward is staring.

If you have been looking at the same cluster for more than two minutes without a placement, you are no longer solving. Move, and come back when something has changed.
`,
  "kakuro-difficulty-explained": `
### The practical upshot

If you take one thing from this page, take this: stop choosing puzzles by size. Choose by technique depth if a rating is available, and by clue totals if it is not.

That change alone will make your practice feel more productive, because you will be training the technique you intended rather than the bookkeeping you happened to encounter.
`,
  "kakuro-vs-sudoku": `
### One habit that transfers better than expected

The discipline of not writing a possibility as if it were a fact transfers completely between the two puzzles, and it is the habit that most affects accuracy.

Both puzzle types punish a solver who places a candidate prematurely. Both reward a solver who keeps the difference between "possible" and "required" clear. If you have that from Sudoku, you are further along in Kakuro than you think.

If you want to test the crossover, enter a grid into the Kakuro Solver and read the step log. Every step will be labelled with the technique it used, and you will see immediately which of your Sudoku instincts apply and which do not.
`,
};
