export const kakuroTechniques = `Kakuro has a small, well-defined set of techniques. They form a ladder: each one is needed only when the ones above it stall. Applying them out of order wastes time, and skipping them leads to unnecessary guessing.

This is the ladder, in order, with the situation where each earns its keep.

## Level 1 — Unique combinations

**What it is:** a clue total that admits exactly one valid digit set for its run length.

**When to use it:** before anything else, on every grid. Scan all clues for the minimum or maximum total of their length, plus the near-extremes.

**Why it works:** no reasoning is required. A three-cell 6 is 1-2-3 and nothing else. You have not deduced that; the arithmetic dictates it.

**Typical impact:** on easy grids, unique combinations and their near relations resolve the majority of the puzzle without any other technique.

The [combination reference](/kakuro-combinations) lists every unique total across all lengths.

## Level 2 — Always-included and excluded digits

**What it is:** a digit that appears in every combination (forced somewhere in the run), or no combination (impossible in the run).

**When to use it:** as soon as unique combinations are exhausted. Look at runs whose total admits two or three combinations, not dozens.

**Why it works:** you gain information without placing a digit. Excluded digits immediately reduce the candidate sets of crossing runs, which is exactly what feeds the next level.

**Example:** a three-cell 8 admits (1,2,5) and (1,3,4). Digit 1 is always included, so every cell in that run excludes 7, 8 and 9.

## Level 3 — Naked singles

**What it is:** a cell with exactly one surviving candidate after both crossing runs are considered.

**When to use it:** after elimination has narrowed things. It is a *result* rather than a search technique — you find it by tracking candidates.

**Why it works:** a white cell must hold a digit consistent with both its across run and its down run. If exactly one digit satisfies both, it is placed.

**Practical note:** naked singles are most common near the edges of the grid, where long boundary runs constrain short interior runs.

## Level 4 — Hidden singles

**What it is:** a digit that fits only one cell within its run, even though that cell has several candidates.

**When to use it:** when no naked singles exist but some runs are nearly complete. A run with two cells left and three digits unplaced is a prime hiding spot.

**Why it works:** every digit in a run's combination set must appear exactly once. If only one cell can hold a particular digit, that cell must hold it.

**How to spot it fast:** for each incomplete run, take the digits that still need placing. For each, count how many cells can hold it. The one with a count of 1 is your hidden single.

## Level 5 — Intersection

**What it is:** intersecting the across candidate set with the down candidate set at a shared cell.

**When to use it:** constantly. This is the highest-yield technique in Kakuro and the one most under-used by people coming from Sudoku.

**Why it works:** a crossing cell belongs to two runs with independent constraints. The digits it may take are the intersection of the two runs' possibilities. Two moderately constrained runs intersect to a single digit surprisingly often.

**Worked example:** a cell sits in a three-cell run totalling 7 (possible digits 1, 2, 4) and a two-cell run totalling 6 (possible digits 1, 2, 4, 5 — wait, two cells totalling 6 gives (1,5) and (2,4)). Take the two-cell 6 properly: its combinations are (1,5) and (2,4), so the digits appearing anywhere are 1, 2, 4 and 5. The intersection with {1,2,4} is {1,2,4}. No collapse.

Now change the down run to a two-cell 3, which must be (1,2). The intersection of {1,2,4} and {1,2} is {1,2} — a real reduction, and if the across run's other cells exclude 1, the cell becomes 2.

The lesson: intersection pays off when at least one of the two runs is short or near-extreme.

## Level 6 — Contradiction chains

**What it is:** assume a candidate, propagate the consequences, and eliminate it if a rule breaks. Record the branch so you can undo it.

**When to use it:** only when levels 1 to 5 all stall. On well-formed puzzles this is rare; on expert grids it is sometimes necessary.

**Why it works:** it is exhaustive deduction over a single branch rather than search over the full tree. You are not guessing at the answer; you are disproving a specific possibility.

**Discipline required:** write down the assumption and everything it forced. If you cannot reconstruct the branch, you cannot undo it safely, and an unclean undo is worse than no attempt.

Our [contradiction chains guide](/learn/kakuro-contradiction-chains) covers the recording method in detail.

## Applying the ladder in practice

The scan order that works:

1. Sweep every clue for unique combinations. Place everything they give you.
2. Sweep again — new placements create new uniques.
3. Check exclusions on short runs. Reduce candidates.
4. Look for naked singles in constrained regions.
5. Look for hidden singles in nearly-complete runs.
6. Intersect aggressively at crossings.
7. Only then consider a contradiction chain.

After any placement, restart at step 1. Kakuro cascades: one correct unique combination frequently creates another three cells away.

## The two habits that matter more than technique

**Validate before you place.** Under the no-repeat rule, a digit that already appears in a run cannot be placed elsewhere in that run. Checking this takes a second and prevents most cascade failures.

**Do not write possibilities as facts.** A digit being candidate is not a digit being required. Only levels 1, 3, 4 and 6 justify writing a digit as final. Keeping pencilled candidates visually distinct from placed digits is the single most reliable way to avoid a contradiction twenty minutes later.

## Practising the ladder

Enter a grid in the [solver](/kakuro-combinations) and step through its explanation. Each step is labelled with the technique that produced it, which turns a solve into a worked example of this ladder in the order you should have applied it. That is a faster way to internalise technique ordering than reading about it — and the [how-to-solve guide](/how-to-solve-kakuro) covers the beginner end of the same ladder.`;
