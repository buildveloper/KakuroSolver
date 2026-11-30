export interface ArticleMeta {
  slug: string;
  cluster: ArticleCluster;
  pillarSlug?: string;
  /** H1. Primary keyword near the start, differs from the title tag. */
  title: string;
  /** <title>. Under 60 chars where possible, primary keyword in first 5 words. */
  titleTag?: string;
  /** 150-160 chars, primary keyword near the start, written as a pitch. */
  metaDescription?: string;
  description: string;
  minutes: number;
  primaryKeyword: string;
  secondary: string[];
  faq: { question: string; answer: string }[];
  related: string[];
  affiliateIds?: string[];
  /** Contextual internal links surfaced at the end of the article. */
  internalLinks?: { anchor: string; href: string }[];
  /** Suggested imagery for this article. */
  images?: { filename: string; alt: string }[];
  schema?: ("Article" | "HowTo" | "FAQPage")[];
}

export type ArticleCluster =
  | "fundamentals"
  | "combinations"
  | "techniques"
  | "practice"
  | "comparisons"
  | "products";

export const articles: ArticleMeta[] = [
  {
    slug: "how-to-solve-kakuro",
    cluster: "fundamentals",
    title: "How to Solve Kakuro: A Complete Beginner's Walkthrough",
    description:
      "Learn Kakuro from the rules up: how runs work, how combinations decide cells, and the exact order of techniques that takes you from your first grid to a full solve.",
    minutes: 11,
    primaryKeyword: "how to solve kakuro",
    secondary: [
      "kakuro tutorial",
      "kakuro for beginners",
      "kakuro step by step",
      "kakuro rules",
    ],
    faq: [
      {
        question: "What is the difference between a Kakuro and a crossword?",
        answer:
          "A crossword fills words into a grid; Kakuro fills the digits 1 to 9 so that each run adds up to its printed clue. Logic alone determines every digit, which is why Kakuro is often described as a number crossword.",
      },
      {
        question: "Can a digit repeat in a Kakuro run?",
        answer:
          "No. Within a single across or down run, a digit may appear at most once. That restriction is what makes combination tables useful: a two-cell run totalling 4 can only be 1 and 3.",
      },
      {
        question: "How long does a beginner Kakuro take?",
        answer:
          "A 5×5 or 6×6 grid usually takes a beginner five to fifteen minutes. Once combination recall improves, many solvers finish the same size in two or three minutes.",
      },
    ],
    related: ["kakuro-rules", "kakuro-combinations", "kakuro-techniques"],
  },
  {
    slug: "kakuro-combinations",
    cluster: "combinations",
    title: "Kakuro Combinations: The Complete Reference for 2 to 9 Cells",
    description:
      "Every Kakuro digit combination from 2 to 9 cells, with counts, always-included digits, and the totals that force a single answer. The table you will actually use while solving.",
    minutes: 12,
    primaryKeyword: "kakuro combinations",
    secondary: [
      "kakuro combination chart",
      "kakuro sums",
      "kakuro digit combinations",
      "kakuro cheat sheet",
    ],
    faq: [
      {
        question: "What is the minimum possible Kakuro clue?",
        answer:
          "For a run of n cells the minimum is 1+2+…+n. A two-cell run starts at 3, a three-cell run at 6, and a nine-cell run at 45.",
      },
      {
        question: "Which Kakuro totals have only one combination?",
        answer:
          "The extremes always do: 3 and 17 for two cells, 6 and 24 for three, 10 and 30 for four, and 45 for nine cells. There are 39 unique (length, total) pairs in total across runs of 2 to 9 cells.",
      },
      {
        question: "Is it worth memorising the tables?",
        answer:
          "Not all of them. Learn the extremes and the low-count entries for 2 and 3 cells first; those cover the majority of forced deductions in typical puzzles.",
      },
    ],
    related: ["two-cell-combinations", "three-cell-combinations", "unique-sums-in-kakuro"],
  },
  {
    slug: "kakuro-techniques",
    cluster: "techniques",
    title: "Kakuro Techniques in the Order You Should Apply Them",
    description:
      "A ladder of Kakuro solving techniques, from naked and hidden singles through unique-combination logic to contradiction chains, each with the situation where it pays off.",
    minutes: 13,
    primaryKeyword: "kakuro techniques",
    secondary: [
      "kakuro solving methods",
      "advanced kakuro",
      "kakuro strategy",
      "kakuro tricks",
    ],
    faq: [
      {
        question: "What is the first technique I should look for?",
        answer:
          "Always scan for runs whose clue corresponds to a single combination, such as a two-cell 3 or a three-cell 7. Those force digits outright before any candidate work is needed.",
      },
      {
        question: "When should I start guessing?",
        answer:
          "Almost never. If every technique fails, pick the cell with the fewest candidates and record the branch you are testing, so you can undo cleanly. On well-formed puzzles a contradiction chain usually resolves it without a true guess.",
      },
    ],
    related: ["how-to-solve-kakuro", "kakuro-contradiction-chains", "kakuro-intersection-technique"],
  },
  {
    slug: "kakuro-rules",
    cluster: "fundamentals",
    title: "Kakuro Rules and Terminology, Explained Plainly",
    description:
      "The complete rule set: clue cells, runs, the no-repeat rule, valid totals, and the standard vocabulary used in every Kakuro guide.",
    minutes: 9,
    primaryKeyword: "kakuro rules",
    secondary: ["kakuro terminology", "kakuro basics", "what is kakuro"],
    faq: [
      {
        question: "Are Kakuro clues always between 3 and 45?",
        answer:
          "A single-cell run could be 1 to 9, but standard puzzles avoid those. For runs of two or more cells, totals range from 3 to 45 depending on length.",
      },
      {
        question: "Do I need to use every digit in a puzzle?",
        answer:
          "No. Digits are only constrained within each run. A grid may legitimately never use a particular digit at all.",
      },
    ],
    related: ["how-to-solve-kakuro", "kakuro-difficulty-explained"],
  },
  {
    slug: "best-kakuro-books",
    cluster: "products",
    title: "Best Kakuro Books for Every Level",
    description:
      "How to choose a Kakuro book that matches your level, what to look for in a good collection, and the trade-offs between print and digital puzzle books.",
    minutes: 10,
    primaryKeyword: "best kakuro books",
    secondary: ["kakuro puzzle books", "kakuro book recommendations"],
    faq: [
      {
        question: "What should I check before buying a Kakuro book?",
        answer:
          "Look for a stated difficulty progression, a solutions section that shows the grid rather than only digits, and page margins large enough to write in pencil.",
      },
      {
        question: "Are large-print Kakuro books easier?",
        answer:
          "The puzzles are not easier, but the grid is larger, which reduces transcription errors and eye strain on dense puzzles. Many solvers find large print genuinely faster.",
      },
    ],
    related: ["printable-kakuro-puzzles", "large-kakuro-grids"],
    affiliateIds: ["book-starter", "book-largeprint"],
  },
  {
    slug: "two-cell-combinations",
    cluster: "combinations",
    pillarSlug: "kakuro-combinations",
    title: "Kakuro Two-Cell Combinations: Every Sum from 3 to 17",
    description:
      "All fifteen two-cell Kakuro totals with their digit pairs, counts, and the four totals that have only one answer. The fastest table to memorise.",
    minutes: 8,
    primaryKeyword: "kakuro two cell combinations",
    secondary: ["2 cell kakuro sums", "kakuro pairs"],
    faq: [
      {
        question: "What are the two-cell combinations in Kakuro?",
        answer:
          "They are the digit pairs summing to 3 through 17: 3=(1,2), 4=(1,3), 5=(1,4)(2,3), and so on up to 17=(8,9). Sum 10 has the most pairs, with four.",
      },
      {
        question: "Which two-cell totals are unique?",
        answer:
          "3, 4, 16 and 17 each have exactly one digit pair, so seeing any of them forces both cells immediately.",
      },
    ],
    related: ["kakuro-combinations", "three-cell-combinations"],
  },
  {
    slug: "three-cell-combinations",
    cluster: "combinations",
    pillarSlug: "kakuro-combinations",
    title: "Kakuro Three-Cell Combinations: Every Sum from 6 to 24",
    description:
      "All nineteen three-cell Kakuro totals, their triplet counts, and the totals that eliminate digits entirely — the highest-value table after two cells.",
    minutes: 8,
    primaryKeyword: "kakuro three cell combinations",
    secondary: ["3 cell kakuro sums", "kakuro triplets"],
    faq: [
      {
        question: "How many three-cell combinations does Kakuro have?",
        answer:
          "There are 19 valid totals from 6 to 24, containing 49 distinct digit triplets in total.",
      },
      {
        question: "Which three-cell total is most common in puzzles?",
        answer:
          "Totals of 7, 8, 22 and 23 appear often because they sharply limit which digits can appear, which makes them good starting points.",
      },
    ],
    related: ["kakuro-combinations", "two-cell-combinations", "four-cell-combinations"],
  },
  {
    slug: "four-cell-combinations",
    cluster: "combinations",
    pillarSlug: "kakuro-combinations",
    title: "Kakuro Four-Cell Combinations: Every Sum from 10 to 30",
    description:
      "All four-cell totals with combination counts, plus how to use the middle totals where many combinations exist but individual digits are still forced.",
    minutes: 7,
    primaryKeyword: "kakuro four cell combinations",
    secondary: ["4 cell kakuro sums"],
    faq: [
      {
        question: "Why do four-cell totals have more combinations?",
        answer:
          "Because more digits can be rearranged within the same sum. A four-cell 20 has 12 combinations, while a two-cell 10 has only 4.",
      },
      {
        question: "What is the single-combination four-cell total?",
        answer:
          "Only 10 (1+2+3+4) and 30 (6+7+8+9) are unique for four cells.",
      },
    ],
    related: ["kakuro-combinations", "five-cell-combinations"],
  },
  {
    slug: "five-cell-combinations",
    cluster: "combinations",
    pillarSlug: "kakuro-combinations",
    title: "Kakuro Five-Cell Combinations and When They Matter",
    description:
      "Five-cell totals from 15 to 35, why they rarely force digits alone, and how to combine them with short runs to make progress.",
    minutes: 7,
    primaryKeyword: "kakuro five cell combinations",
    secondary: ["5 cell kakuro sums"],
    faq: [
      {
        question: "Are five-cell runs hard to solve?",
        answer:
          "Individually yes, because the combination counts are high. They become tractable when a crossing two-cell or three-cell run removes most candidates.",
      },
    ],
    related: ["kakuro-combinations", "large-kakuro-grids"],
  },
  {
    slug: "unique-sums-in-kakuro",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "Unique Sums in Kakuro: Finding the Totals That Force Digits",
    description:
      "How to recognise which clue totals have exactly one valid combination, why the extremes always do, and how to use the always-included digit to break mid-puzzles open.",
    minutes: 9,
    primaryKeyword: "unique sums in kakuro",
    secondary: ["kakuro single combination", "kakuro forced digits"],
    faq: [
      {
        question: "How many unique sums are there in Kakuro?",
        answer:
          "Across runs of 2 to 9 cells there are 39 totals with only one valid combination, including both extremes of every length.",
      },
      {
        question: "What is an always-included digit?",
        answer:
          "A digit that appears in every combination for a given length and total. For a two-cell 4, both 1 and 3 appear in the only combination, so both are forced.",
      },
    ],
    related: ["kakuro-combinations", "unique-combination-technique"],
  },
  {
    slug: "kakuro-hidden-single",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "The Hidden Single in Kakuro: When Only One Cell Can Hold a Digit",
    description:
      "Hidden singles differ from naked singles: the cell has several candidates, but a digit fits nowhere else in the run. Here is how to spot them quickly.",
    minutes: 8,
    primaryKeyword: "kakuro hidden single",
    secondary: ["kakuro single candidate", "kakuro eliminations"],
    faq: [
      {
        question: "What is the difference between a naked single and a hidden single?",
        answer:
          "A naked single has only one possible digit left. A hidden single cell may allow several digits, but one digit has no other home in that run, which forces it.",
      },
    ],
    related: ["kakuro-naked-single", "kakuro-techniques"],
  },
  {
    slug: "kakuro-naked-single",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "Naked Singles: The First Technique That Always Applies",
    description:
      "How cross-run elimination leaves a single candidate, how to track it without notes, and why this technique resolves most easy grids on its own.",
    minutes: 7,
    primaryKeyword: "kakuro naked single",
    secondary: ["kakuro single candidate technique"],
    faq: [
      {
        question: "How do I find naked singles quickly?",
        answer:
          "Look at cells where one crossing run is short and heavily constrained. If a three-cell run already has two digits placed, every empty cell in it usually has only a few candidates left.",
      },
    ],
    related: ["kakuro-hidden-single", "kakuro-intersection-technique"],
  },
  {
    slug: "unique-combination-technique",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "The Unique Combination Technique in Kakuro",
    description:
      "When a run's total admits exactly one digit set, every cell in that run is constrained at once. This guide shows how to chain those deductions.",
    minutes: 8,
    primaryKeyword: "kakuro unique combination",
    secondary: ["kakuro single combination technique"],
    faq: [
      {
        question: "Why is a unique combination so powerful?",
        answer:
          "It converts one clue into complete information for the whole run, letting you place or eliminate digits in every cell simultaneously rather than one at a time.",
      },
    ],
    related: ["unique-sums-in-kakuro", "kakuro-techniques"],
  },
  {
    slug: "kakuro-intersection-technique",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "Intersection Logic: Combining Across and Down Candidates",
    description:
      "Every white cell sits at the crossing of two runs. Intersecting their candidate sets is the single most productive operation in Kakuro — here is how to do it mentally.",
    minutes: 9,
    primaryKeyword: "kakuro intersection technique",
    secondary: ["kakuro cross elimination", "kakuro candidate intersection"],
    faq: [
      {
        question: "How often does intersection logic help?",
        answer:
          "On most medium grids it is responsible for the majority of placements. Two moderately constrained runs often intersect to a single digit.",
      },
    ],
    related: ["kakuro-naked-single", "kakuro-techniques"],
  },
  {
    slug: "kakuro-contradiction-chains",
    cluster: "techniques",
    pillarSlug: "kakuro-techniques",
    title: "Contradiction Chains: The Advanced Kakuro Safety Net",
    description:
      "When no direct deduction exists, testing a candidate until it breaks is a legitimate technique — provided you record the branch and undo it cleanly. Here is the disciplined version.",
    minutes: 10,
    primaryKeyword: "kakuro contradiction",
    secondary: ["kakuro trial and error", "advanced kakuro techniques"],
    faq: [
      {
        question: "Is guessing allowed in Kakuro?",
        answer:
          "Puzzles are designed to be solvable by logic, but advanced solvers use contradiction chains: assume a digit, propagate until it fails, then eliminate that digit. It is deduction, not guessing, when the branch is recorded.",
      },
    ],
    related: ["kakuro-techniques", "hardest-kakuro-puzzles"],
  },
  {
    slug: "hardest-kakuro-puzzles",
    cluster: "practice",
    pillarSlug: "kakuro-techniques",
    title: "What Makes a Kakuro Puzzle Hard?",
    description:
      "Hard Kakuro is not about grid size. It is about low information at the start, long runs with many combinations, and a solve path that requires chained deductions.",
    minutes: 9,
    primaryKeyword: "hardest kakuro puzzles",
    secondary: ["hard kakuro", "expert kakuro"],
    faq: [
      {
        question: "Are bigger Kakuro grids harder?",
        answer:
          "Not necessarily. A large grid with many short runs is often easier than a compact grid dominated by long runs with mid-range totals.",
      },
    ],
    related: ["kakuro-difficulty-explained", "large-kakuro-grids"],
  },
  {
    slug: "kakuro-vs-sudoku",
    cluster: "comparisons",
    pillarSlug: "how-to-solve-kakuro",
    title: "Kakuro vs Sudoku: What Actually Differs",
    description:
      "Both use digits 1 to 9 in a grid, but the constraints are different in kind. A comparison of difficulty curves, technique transfer, and which suits which kind of solver.",
    minutes: 8,
    primaryKeyword: "kakuro vs sudoku",
    secondary: ["difference between kakuro and sudoku", "kakuro or sudoku"],
    faq: [
      {
        question: "Is Kakuro harder than Sudoku?",
        answer:
          "They are difficult in different ways. Sudoku relies on positional patterns; Kakuro relies on arithmetic combinations. Most solvers find Kakuro arithmetic easier at first and pattern logic easier later.",
      },
      {
        question: "Do Sudoku skills transfer to Kakuro?",
        answer:
          "Partly. Candidate elimination and hidden-single reasoning transfer directly; substitution and X-wing style patterns do not, because Kakuro has no equivalent of a shared row constraint.",
      },
    ],
    related: ["kakuro-vs-cross-sums", "how-to-solve-kakuro"],
  },
  {
    slug: "kakuro-vs-cross-sums",
    cluster: "comparisons",
    pillarSlug: "kakuro-rules",
    title: "Kakuro and Cross Sums: Same Puzzle, Different Name?",
    description:
      "Cross sums, Kakuro, and Kakkuro are closely related. Here is the actual history of the names and whether the rules differ anywhere that matters.",
    minutes: 7,
    primaryKeyword: "kakuro vs cross sums",
    secondary: ["cross sums puzzle", "kakuro other names"],
    faq: [
      {
        question: "Is Kakuro the same as Cross Sums?",
        answer:
          "In practice yes. Cross sums is the older English name for the same puzzle type; Kakuro is the Japanese name that became dominant after the 1980s.",
      },
    ],
    related: ["history-of-kakuro", "kakuro-vs-sudoku"],
  },
  {
    slug: "large-kakuro-grids",
    cluster: "practice",
    pillarSlug: "kakuro-techniques",
    title: "How to Solve Large Kakuro Grids Without Losing Track",
    description:
      "Practical workflow for 11×11 and larger: region ordering, pencil-mark discipline, and the transcription habits that prevent the errors that ruin big grids.",
    minutes: 10,
    primaryKeyword: "large kakuro grids",
    secondary: ["big kakuro", "kakuro 11x11"],
    faq: [
      {
        question: "Should I split a large grid into regions?",
        answer:
          "Yes. Solve one region until it stalls, then move on. This keeps your mental candidate tracking small enough to be reliable.",
      },
    ],
    related: ["kakuro-speed-tips", "hardest-kakuro-puzzles"],
  },
  {
    slug: "kakuro-speed-tips",
    cluster: "practice",
    pillarSlug: "kakuro-techniques",
    title: "Kakuro Speed Tips That Actually Work",
    description:
      "The habits that separate a three-minute solve from a twelve-minute one: scanning order, combination recall, and when to stop checking a region.",
    minutes: 8,
    primaryKeyword: "kakuro speed tips",
    secondary: ["solve kakuro faster", "kakuro timing"],
    faq: [
      {
        question: "What is a good Kakuro solve time?",
        answer:
          "For a 7×7 easy grid, under four minutes is solid and under two is fast. Large grids scale roughly with cell count rather than linearly.",
      },
    ],
    related: ["large-kakuro-grids", "kakuro-practice-guide"],
  },
  {
    slug: "kakuro-beginner-mistakes",
    cluster: "practice",
    pillarSlug: "how-to-solve-kakuro",
    title: "Seven Kakuro Mistakes Beginners Make",
    description:
      "Most failed solves come from a small set of habits: ignoring the no-repeat rule, skipping the validation pass, and writing digits before checking a run.",
    minutes: 8,
    primaryKeyword: "kakuro mistakes",
    secondary: ["kakuro errors", "kakuro beginner problems"],
    faq: [
      {
        question: "Why does my Kakuro end in a contradiction?",
        answer:
          "Almost always a duplicated digit within a run that was missed during placement. Check each completed run for repeats before continuing.",
      },
    ],
    related: ["how-to-solve-kakuro", "kakuro-rules"],
  },
  {
    slug: "kakuro-practice-guide",
    cluster: "practice",
    pillarSlug: "how-to-solve-kakuro",
    title: "A Daily Kakuro Practice Plan That Builds Real Skill",
    description:
      "Twenty minutes a day is enough to move from beginner to confident. A four-week plan with specific grid sizes, difficulty targets, and what to review.",
    minutes: 9,
    primaryKeyword: "daily kakuro practice",
    secondary: ["kakuro practice plan", "kakuro habit"],
    faq: [
      {
        question: "How often should I practise Kakuro?",
        answer:
          "Daily short sessions beat weekly long ones. Fifteen to twenty minutes a day retains combination recall far better than an occasional marathon.",
      },
    ],
    related: ["kakuro-speed-tips", "how-to-solve-kakuro"],
  },
  {
    slug: "printable-kakuro-puzzles",
    cluster: "practice",
    pillarSlug: "best-kakuro-books",
    title: "Printable Kakuro Puzzles: How to Get Good Prints",
    description:
      "What makes a Kakuro grid print well: cell size, clue legibility, margin space for pencil marks, and how to scale a grid to A4 or Letter.",
    minutes: 7,
    primaryKeyword: "printable kakuro puzzles",
    secondary: ["kakuro print", "free kakuro printables"],
    faq: [
      {
        question: "What cell size prints best?",
        answer:
          "Around 22 to 26 mm per cell for comfortable pencil marks. Below 18 mm most solvers start making transcription errors.",
      },
    ],
    related: ["best-kakuro-books", "kakuro-for-kids"],
  },
  {
    slug: "kakuro-for-kids",
    cluster: "practice",
    pillarSlug: "how-to-solve-kakuro",
    title: "Kakuro for Kids: An Age-Appropriate Introduction",
    description:
      "Kakuro teaches arithmetic fluency and careful reasoning. Here is how to introduce it at different ages, with smaller grids and reduced digit ranges.",
    minutes: 8,
    primaryKeyword: "kakuro for kids",
    secondary: ["kakuro children", "kakuro for students"],
    faq: [
      {
        question: "What age can a child start Kakuro?",
        answer:
          "Around eight or nine, once addition within 20 is fluent. Start with 4×4 grids using only digits 1 to 5.",
      },
    ],
    related: ["kakuro-in-the-classroom", "printable-kakuro-puzzles"],
  },
  {
    slug: "kakuro-in-the-classroom",
    cluster: "practice",
    pillarSlug: "how-to-solve-kakuro",
    title: "Using Kakuro in the Classroom",
    description:
      "Lesson-ready ways to use Kakuro for arithmetic practice, deduction, and persistence, including differentiation by grid size and time-boxed formats.",
    minutes: 9,
    primaryKeyword: "kakuro classroom",
    secondary: ["kakuro teaching", "kakuro maths activity"],
    faq: [
      {
        question: "What maths skills does Kakuro reinforce?",
        answer:
          "Number bonds, commutativity, systematic listing of possibilities, and the habit of verifying a result rather than assuming it.",
      },
    ],
    related: ["kakuro-for-kids", "how-to-solve-kakuro"],
  },
  {
    slug: "history-of-kakuro",
    cluster: "fundamentals",
    pillarSlug: "kakuro-rules",
    title: "A Short History of Kakuro",
    description:
      "From American cross-sum puzzles to the Japanese name that stuck, and how the puzzle spread through newspaper puzzle pages into apps.",
    minutes: 7,
    primaryKeyword: "history of kakuro",
    secondary: ["kakuro origin", "cross sums history"],
    faq: [
      {
        question: "Where did Kakuro originate?",
        answer:
          "Cross-sum puzzles appeared in American puzzle publications in the mid-twentieth century. The name Kakuro, and the modern form's popularity, developed in Japan.",
      },
    ],
    related: ["kakuro-vs-cross-sums", "kakuro-rules"],
  },
  {
    slug: "best-kakuro-apps",
    cluster: "products",
    pillarSlug: "best-kakuro-books",
    title: "Kakuro Apps vs a Web Solver: What to Use When",
    description:
      "Native apps offer offline play and touch-first input; web solvers offer step explanations and no install. How to choose based on what you actually need.",
    minutes: 9,
    primaryKeyword: "best kakuro apps",
    secondary: ["kakuro app", "kakuro mobile"],
    faq: [
      {
        question: "Do I need an app to play Kakuro?",
        answer:
          "No. A browser-based solver works on any device and adds explanation features that most native apps do not offer.",
      },
    ],
    related: ["best-kakuro-solvers", "kakuro-solver-guide"],
    affiliateIds: ["app-alternatives"],
  },
  {
    slug: "best-kakuro-solvers",
    cluster: "products",
    pillarSlug: "best-kakuro-books",
    title: "What to Look for in a Kakuro Solver",
    description:
      "The features that separate a useful solver from a solution dump: step explanations, combination analysis, input validation, and photo import with correction.",
    minutes: 9,
    primaryKeyword: "best kakuro solvers",
    secondary: ["kakuro solver comparison", "kakuro solver online"],
    faq: [
      {
        question: "What makes a Kakuro solver useful for learning?",
        answer:
          "Explanations that name the technique and the numbers involved. A solver that only returns the finished grid teaches nothing.",
      },
    ],
    related: ["kakuro-solver-guide", "best-kakuro-apps"],
  },
  {
    slug: "kakuro-difficulty-explained",
    cluster: "fundamentals",
    pillarSlug: "kakuro-techniques",
    title: "How Kakuro Difficulty Is Actually Measured",
    description:
      "Size is the weakest difficulty signal. This explains the factors that matter — starting information, run length distribution, and the techniques a solve path requires.",
    minutes: 8,
    primaryKeyword: "kakuro difficulty",
    secondary: ["kakuro levels", "kakuro easy medium hard"],
    faq: [
      {
        question: "What makes a Kakuro easy or hard?",
        answer:
          "Primarily the technique depth required. Grids solvable by unique combinations and naked singles are easy; grids needing hidden singles and contradiction chains are hard.",
      },
    ],
    related: ["hardest-kakuro-puzzles", "kakuro-techniques"],
  },
  {
    slug: "kakuro-solver-guide",
    cluster: "products",
    pillarSlug: "best-kakuro-books",
    title: "How to Use the Kakuro Solver: A Two-Minute Tour",
    description:
      "Enter clues, check the grid, solve, and step through the reasoning. A short practical walkthrough of every control on the solver page.",
    minutes: 6,
    primaryKeyword: "how to use kakuro solver",
    secondary: ["kakuro solver tutorial", "kakuro solver guide"],
    faq: [
      {
        question: "Can I use the solver to check my own answer?",
        answer:
          "Yes. Enter your digits and compare with the step-by-step solution; the first divergence tells you exactly where the error was introduced.",
      },
      {
        question: "Does the solver work on mobile?",
        answer:
          "Yes. The grid is touch-friendly and the step controls are sized for thumbs, with the combination panel collapsing below the grid.",
      },
    ],
    related: ["best-kakuro-solvers", "kakuro-techniques"],
  },
];

export const pillars = articles.filter(
  (article) => article.slug === "how-to-solve-kakuro" || article.slug === "kakuro-combinations" || article.slug === "kakuro-techniques" || article.slug === "kakuro-rules" || article.slug === "best-kakuro-books",
);

export function articleBySlug(slug: string): ArticleMeta | undefined {
  return articles.find((article) => article.slug === slug);
}

export function supportingFor(pillarSlug: string): ArticleMeta[] {
  return articles.filter((article) => article.pillarSlug === pillarSlug);
}
