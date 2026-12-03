/**
 * On-page SEO copy for every article, kept separate from the article metadata
 * so the editorial layer can be reviewed without touching structure.
 */
export interface ArticleSeo {
  /** <title>: primary keyword in the first five words, under 60 chars ideally. */
  titleTag: string;
  /** 150-160 chars, keyword near the start, written as a click pitch. */
  metaDescription: string;
}

export const articleSeo: Record<string, ArticleSeo> = {
  "how-to-solve-kakuro": {
    titleTag: "How to Solve Kakuro: Step-by-Step Beginner Guide",
    metaDescription:
      "Learn how to solve Kakuro step by step: the two rules, how combinations decide cells, and the exact technique order that unlocks harder grids.",
  },
  "kakuro-combinations": {
    titleTag: "Kakuro Combinations Chart: Every Sum for 2–9 Cells",
    metaDescription:
      "Kakuro combinations for every run length from 2 to 9 cells, with counts, always-included digits, and the totals that force a single answer.",
  },
  "kakuro-techniques": {
    titleTag: "Kakuro Techniques in the Right Order (Full Ladder)",
    metaDescription:
      "Kakuro techniques in the order you should apply them, from unique combinations and hidden singles to intersection logic and contradiction chains.",
  },
  "kakuro-rules": {
    titleTag: "Kakuro Rules Explained: Clues, Runs and No-Repeat",
    metaDescription:
      "Kakuro rules explained plainly for new solvers: how clue cells work, what counts as a run, why digits never repeat, and the valid totals per length.",
  },
  "choosing-kakuro-puzzles": {
    titleTag: "Best Kakuro Books: How to Choose by Difficulty",
    metaDescription:
      "How to choose the best Kakuro book for your level: difficulty progression, full-grid solutions, cell size, page margins, and print versus digital.",
  },
  "two-cell-combinations": {
    titleTag: "Kakuro Two-Cell Combinations: Sums 3 to 17",
    metaDescription:
      "Kakuro two-cell combinations for every total from 3 to 17, including the four sums that force both digits and the exclusions worth memorising.",
  },
  "three-cell-combinations": {
    titleTag: "Kakuro Three-Cell Combinations: Sums 6 to 24",
    metaDescription:
      "Kakuro three-cell combinations for every total from 6 to 24, with combination counts, universal digits, and the totals that decide a single cell.",
  },
  "four-cell-combinations": {
    titleTag: "Kakuro Four-Cell Combinations: Sums 10 to 30",
    metaDescription:
      "Kakuro four-cell combinations from 10 to 30, why mid-range totals resist enumeration, and the subtraction check that replaces memorising them.",
  },
  "five-cell-combinations": {
    titleTag: "Kakuro Five-Cell Combinations and How to Use Them",
    metaDescription:
      "Kakuro five-cell combinations explained: why subtraction beats enumeration, how to test a single digit, and where long runs genuinely pay off.",
  },
  "unique-sums-in-kakuro": {
    titleTag: "Unique Sums in Kakuro: Totals That Force Digits",
    metaDescription:
      "Unique sums in Kakuro: which totals have exactly one combination, how to derive the extremes, and the complement trick that halves the memorising.",
  },
  "kakuro-hidden-single": {
    titleTag: "Hidden Single in Kakuro: How to Spot One Fast",
    metaDescription:
      "The hidden single in Kakuro: what it is, how it differs from a naked single, and a fast run-based scan that breaks mid-solve stalls reliably.",
  },
  "kakuro-naked-single": {
    titleTag: "Kakuro Naked Single: The First Technique to Learn",
    metaDescription:
      "Kakuro naked singles explained with a worked crossing, where they cluster on the grid, and the two-second check that prevents bad placements.",
  },
  "unique-combination-technique": {
    titleTag: "Kakuro Unique Combination: Totals That Force a Run",
    metaDescription:
      "The unique combination technique in Kakuro: why a single clue constrains a whole run, how to chain deductions, and the mistake that breaks grids.",
  },
  "kakuro-intersection-technique": {
    titleTag: "Kakuro Intersection Logic: Crossing Candidates",
    metaDescription:
      "Kakuro intersection logic: intersect across and down candidate sets at a crossing, prioritise short runs, and eliminate several digits at once.",
  },
  "kakuro-contradiction-chains": {
    titleTag: "Contradiction Chains: Advanced Kakuro Method",
    metaDescription:
      "Contradiction chains in Kakuro: a disciplined way to test a candidate, propagate its consequences, and eliminate it without guessing blindly.",
  },
  "hardest-kakuro-puzzles": {
    titleTag: "What Makes a Kakuro Puzzle Hard? Real Factors",
    metaDescription:
      "Why some Kakuro grids are genuinely hard: low starting information, long runs, mid-range totals, and the technique depth a solve actually needs.",
  },
  "kakuro-vs-sudoku": {
    titleTag: "Kakuro vs Sudoku: How the Constraints Differ",
    metaDescription:
      "Kakuro vs Sudoku compared: positional versus arithmetic constraints, how the difficulty curves differ, and which solving skills actually transfer.",
  },
  "kakuro-vs-cross-sums": {
    titleTag: "Kakuro vs Cross Sums: Same Puzzle, Two Names",
    metaDescription:
      "Kakuro and cross sums are the same puzzle under two names. Here is the naming history and the one convention worth checking when transcribing.",
  },
  "large-kakuro-grids": {
    titleTag: "How to Solve Large Kakuro Grids Without Errors",
    metaDescription:
      "How to solve large Kakuro grids: global sweeps, region discipline, notation that actually scales, and the validation step that saves an hour.",
  },
  "kakuro-speed-tips": {
    titleTag: "Kakuro Speed Tips That Cut Solve Times",
    metaDescription:
      "Kakuro speed tips that actually work: sweep for unique totals first, scan runs rather than cells, and stop grinding regions that have stalled.",
  },
  "kakuro-beginner-mistakes": {
    titleTag: "Seven Kakuro Mistakes Beginners Make (and Fixes)",
    metaDescription:
      "Seven Kakuro mistakes beginners make, from ignoring the no-repeat rule to writing candidates as facts, with a practical fix for every one.",
  },
  "kakuro-practice-guide": {
    titleTag: "A Daily Kakuro Practice Plan That Works",
    metaDescription:
      "A four-week daily Kakuro practice plan: grid sizes week by week, what to review after each solve, and how to break through common plateaus.",
  },
  "printable-kakuro-puzzles": {
    titleTag: "Printable Kakuro Puzzles: Sizing and Printing",
    metaDescription:
      "Printable Kakuro puzzles done right: cell sizes that keep clue digits legible, margin space for pencil marks, and print settings that work.",
  },
  "kakuro-for-kids": {
    titleTag: "Kakuro for Kids: Ages, Grid Sizes and First Steps",
    metaDescription:
      "Kakuro for kids: the right starting age, digit-restricted grids, a first-lesson script, and how to avoid the most common teaching mistake.",
  },
  "kakuro-in-the-classroom": {
    titleTag: "Using Kakuro in the Classroom: Lesson Formats",
    metaDescription:
      "Using Kakuro in the classroom: a ten-minute lesson plan, differentiation by grid size, and assessment through explanation rather than answers.",
  },
  "history-of-kakuro": {
    titleTag: "A Short History of Kakuro and Cross Sums",
    metaDescription:
      "A short history of Kakuro: American cross-sum puzzles, the Japanese renaming, the post-Sudoku boom, and why the four rules never changed.",
  },
  "best-kakuro-apps": {
    titleTag: "Kakuro Apps vs a Web Solver: Which to Use",
    metaDescription:
      "Kakuro apps versus a web solver: what native apps genuinely do well offline, what they miss on explanation, and how to test one before relying.",
  },
  "best-kakuro-solvers": {
    titleTag: "What Makes a Good Kakuro Solver? 5 Checks",
    metaDescription:
      "What makes a good Kakuro solver: clue validation, step-by-step explanation, combination analysis, input checks, and photo import with correction.",
  },
  "kakuro-difficulty-explained": {
    titleTag: "Kakuro Difficulty Ratings: What Actually Matters",
    metaDescription:
      "How Kakuro difficulty is actually measured: technique depth, starting information, run length distribution, and why size is the weakest signal.",
  },
  "kakuro-solver-guide": {
    titleTag: "How to Use the Kakuro Solver: Quick Tour",
    metaDescription:
      "How to use the Kakuro Solver: enter clues, validate the grid, solve, step through the reasoning, and read the combination analysis panel.",
  },
};

/** Contextual internal links per article, rendered after the body. */
export const articleLinks: Record<string, { anchor: string; href: string }[]> = {
  "how-to-solve-kakuro": [
    { anchor: "Kakuro combination chart", href: "/kakuro-combinations" },
    { anchor: "the full technique ladder", href: "/kakuro-techniques" },
    { anchor: "Kakuro rules for beginners", href: "/kakuro-rules" },
    { anchor: "free Kakuro solver", href: "/" },
  ],
  "kakuro-combinations": [
    { anchor: "two-cell combinations", href: "/learn/two-cell-combinations" },
    { anchor: "three-cell combinations", href: "/learn/three-cell-combinations" },
    { anchor: "unique sums that force digits", href: "/learn/unique-sums-in-kakuro" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "kakuro-techniques": [
    { anchor: "hidden singles explained", href: "/learn/kakuro-hidden-single" },
    { anchor: "intersection logic at crossings", href: "/learn/kakuro-intersection-technique" },
    { anchor: "contradiction chains", href: "/learn/kakuro-contradiction-chains" },
    { anchor: "the combination reference", href: "/kakuro-combinations" },
  ],
  "two-cell-combinations": [
    { anchor: "the full combination reference", href: "/kakuro-combinations" },
    { anchor: "three-cell combinations", href: "/learn/three-cell-combinations" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "three-cell-combinations": [
    { anchor: "two-cell combinations", href: "/learn/two-cell-combinations" },
    { anchor: "four-cell combinations", href: "/learn/four-cell-combinations" },
    { anchor: "unique sums in Kakuro", href: "/learn/unique-sums-in-kakuro" },
  ],
  "four-cell-combinations": [
    { anchor: "five-cell combinations", href: "/learn/five-cell-combinations" },
    { anchor: "the full combination reference", href: "/kakuro-combinations" },
    { anchor: "solving large Kakuro grids", href: "/learn/large-kakuro-grids" },
  ],
  "five-cell-combinations": [
    { anchor: "four-cell combinations", href: "/learn/four-cell-combinations" },
    { anchor: "solving large Kakuro grids", href: "/learn/large-kakuro-grids" },
    { anchor: "the combination reference", href: "/kakuro-combinations" },
  ],
  "unique-sums-in-kakuro": [
    { anchor: "the unique combination technique", href: "/learn/unique-combination-technique" },
    { anchor: "Kakuro combination chart", href: "/kakuro-combinations" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
  ],
  "kakuro-hidden-single": [
    { anchor: "naked singles", href: "/learn/kakuro-naked-single" },
    { anchor: "intersection logic", href: "/learn/kakuro-intersection-technique" },
    { anchor: "full technique ladder", href: "/kakuro-techniques" },
  ],
  "kakuro-naked-single": [
    { anchor: "hidden singles", href: "/learn/kakuro-hidden-single" },
    { anchor: "intersection logic", href: "/learn/kakuro-intersection-technique" },
    { anchor: "Kakuro beginner mistakes", href: "/learn/kakuro-beginner-mistakes" },
  ],
  "unique-combination-technique": [
    { anchor: "unique sums in Kakuro", href: "/learn/unique-sums-in-kakuro" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
    { anchor: "Kakuro combination chart", href: "/kakuro-combinations" },
  ],
  "kakuro-intersection-technique": [
    { anchor: "naked singles", href: "/learn/kakuro-naked-single" },
    { anchor: "hidden singles", href: "/learn/kakuro-hidden-single" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "kakuro-contradiction-chains": [
    { anchor: "the full technique ladder", href: "/kakuro-techniques" },
    { anchor: "what makes a Kakuro hard", href: "/learn/hardest-kakuro-puzzles" },
    { anchor: "Kakuro speed tips", href: "/learn/kakuro-speed-tips" },
  ],
  "hardest-kakuro-puzzles": [
    { anchor: "how Kakuro difficulty is measured", href: "/learn/kakuro-difficulty-explained" },
    { anchor: "contradiction chains", href: "/learn/kakuro-contradiction-chains" },
    { anchor: "solving large grids", href: "/learn/large-kakuro-grids" },
  ],
  "kakuro-vs-sudoku": [
    { anchor: "Kakuro rules", href: "/kakuro-rules" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
    { anchor: "Kakuro vs cross sums", href: "/learn/kakuro-vs-cross-sums" },
  ],
  "kakuro-vs-cross-sums": [
    { anchor: "Kakuro rules", href: "/kakuro-rules" },
    { anchor: "the history of Kakuro", href: "/learn/history-of-kakuro" },
    { anchor: "Kakuro vs Sudoku", href: "/learn/kakuro-vs-sudoku" },
  ],
  "large-kakuro-grids": [
    { anchor: "Kakuro speed tips", href: "/learn/kakuro-speed-tips" },
    { anchor: "printable Kakuro puzzles", href: "/learn/printable-kakuro-puzzles" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
  ],
  "kakuro-speed-tips": [
    { anchor: "solving large Kakuro grids", href: "/learn/large-kakuro-grids" },
    { anchor: "Kakuro beginner mistakes", href: "/learn/kakuro-beginner-mistakes" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
  ],
  "kakuro-beginner-mistakes": [
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
    { anchor: "Kakuro rules", href: "/kakuro-rules" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
  ],
  "kakuro-practice-guide": [
    { anchor: "the daily Kakuro puzzle", href: "/daily-kakuro" },
    { anchor: "Kakuro speed tips", href: "/learn/kakuro-speed-tips" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "printable-kakuro-puzzles": [
    { anchor: "choosing Kakuro puzzles", href: "/learn/choosing-kakuro-puzzles" },
    { anchor: "Kakuro for kids", href: "/learn/kakuro-for-kids" },
    { anchor: "Kakuro combination chart", href: "/kakuro-combinations" },
  ],
  "kakuro-for-kids": [
    { anchor: "Kakuro in the classroom", href: "/learn/kakuro-in-the-classroom" },
    { anchor: "printable Kakuro puzzles", href: "/learn/printable-kakuro-puzzles" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "kakuro-in-the-classroom": [
    { anchor: "Kakuro for kids", href: "/learn/kakuro-for-kids" },
    { anchor: "printable Kakuro puzzles", href: "/learn/printable-kakuro-puzzles" },
    { anchor: "Kakuro rules", href: "/kakuro-rules" },
  ],
  "history-of-kakuro": [
    { anchor: "Kakuro vs cross sums", href: "/learn/kakuro-vs-cross-sums" },
    { anchor: "Kakuro rules", href: "/kakuro-rules" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
  ],
  "choosing-kakuro-puzzles": [
    { anchor: "printable Kakuro puzzles", href: "/learn/printable-kakuro-puzzles" },
    { anchor: "how to solve Kakuro", href: "/how-to-solve-kakuro" },
    { anchor: "Kakuro practice plan", href: "/learn/kakuro-practice-guide" },
  ],
  "best-kakuro-apps": [
    { anchor: "what makes a good solver", href: "/learn/best-kakuro-solvers" },
    { anchor: "how to use the Kakuro Solver", href: "/learn/kakuro-solver-guide" },
    { anchor: "printable Kakuro puzzles", href: "/learn/printable-kakuro-puzzles" },
  ],
  "best-kakuro-solvers": [
    { anchor: "how to use the Kakuro Solver", href: "/learn/kakuro-solver-guide" },
    { anchor: "Kakuro apps compared", href: "/learn/best-kakuro-apps" },
    { anchor: "the combination reference", href: "/kakuro-combinations" },
  ],
  "kakuro-difficulty-explained": [
    { anchor: "what makes a Kakuro hard", href: "/learn/hardest-kakuro-puzzles" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
    { anchor: "Kakuro practice plan", href: "/learn/kakuro-practice-guide" },
  ],
  "kakuro-solver-guide": [
    { anchor: "the combination reference", href: "/kakuro-combinations" },
    { anchor: "the technique ladder", href: "/kakuro-techniques" },
    { anchor: "daily Kakuro puzzle", href: "/daily-kakuro" },
  ],
};

/** Suggested imagery. Filenames double as implementation notes. */
export const articleImages: Record<string, { filename: string; alt: string }[]> = {
  default: [
    {
      filename: "kakuro-grid-clue-cells.png",
      alt: "Kakuro grid showing black clue cells with across and down totals beside white play cells",
    },
  ],
};
