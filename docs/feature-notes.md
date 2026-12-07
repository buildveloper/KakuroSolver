# Solver clue-combination feature — codebase notes and feasibility

Date: 2026-12-07  
Branch: `feature/clue-combinations` (stacked on `seo/technical-audit-2026-12-07`)

## Task 0 — How the codebase represents the solver

### Grid, clues and runs

- `src/lib/kakuro/types.ts` defines the whole model:
  - `Grid { width, height, cells: Cell[] }` — one flat, row-major array.
  - `Cell { kind: "white" | "black", across?: number | null, down?: number | null, value?: number | null }`.
  - `Run { direction: "across" | "down", cells: number[], sum: number, startIndex: number }`.
  - `Run.startIndex` is the **clue (black) cell**, not the first white cell. There is no `length` field; length is `run.cells.length`. A missing clue total is stored as `sum: 0`.
- `src/lib/kakuro/grid.ts` derives runs on demand with `runsOf()`. It emits every across run first, then every down run. Nothing caches runs on the grid.
- `runLookup()` maps each white cell to its across and down runs. A black cell can own an across run, a down run, or both.
- The black cell UI already has separate across/down clue buttons, but they currently open the clue editor and are `tabIndex={-1}`.

### Combination tables

- `src/lib/kakuro/combinations.ts` builds the complete 511-mask table once at module load by iterating masks `0..511`.
- The reusable exports are `combinationInfo`, `combinationMasks`, `maskToDigits`, `maskHas`, `digitsInEveryCombination`, `digitsInNoCombination`, `uniqueCombination`, `combinationsForLength`, `isValidSum`, `minSum` and `maxSum`.
- The new feature imports these helpers. It does not create a second table or re-enumerate masks.
- There is no exported helper that filters a run's combinations by multiple placed digits. The solver has a private `validMasks()` for its internal candidate state; the UI will add a pure, UI-facing filter in `src/lib/kakuro/eliminations.ts`.

### What the solver outputs today

- `solveGrid(grid, options)` returns `SolveResult`:
  - `status: "solved" | "invalid" | "unsolvable" | "timeout"`
  - `solution?: Grid`
  - `steps: SolveStep[]`
  - `difficulty`, `elapsedMs`, `techniqueCounts`
- `SolveStep` carries `index`, `kind`, `cell`, `run`, `digits`, `eliminated`, `value`, `reasonKey` and `reasonArgs`.
- `search()` finds the solution. A separate `explain()` pass records the steps. The steps are **not** the exact search trace: `explain()` is a greedy, non-backtracking pass over the input grid and can stop on a contradiction while still appending a final `solved` step.
- The UI receives both `solution` and `steps`, but replays placements from `steps[0..stepIndex]`. `StepList` turns each step kind into a localized sentence with `t.rich(...)`.
- **Honest capability statement:** the solver shows the solution and explains each step it uses. It does not claim that the explanation is the exact search trace.

### Framework, state and i18n

- Next.js 16 App Router, React 19 client components, TypeScript.
- Local React state only (`useState`, `useMemo`, `useCallback`); no Redux, Zustand or global store.
- `next-intl` 4.4 with 24 locales. Each locale has one `messages/<locale>/common.json`.
- The i18n coverage test requires every locale to have exactly the same keys as English, and the placeholder test requires every `{placeholder}` and HTML tag to survive translation.
- The DeepSeek translation pipeline is configured but the account currently returns HTTP 402 (insufficient balance). The short capability line is translated manually; longer English-only SEO copy uses English placeholder keys in non-English locales and is not rendered there.

### Risk assessment

- No grid-structure blocker: the grid is a flat array, runs are derived deterministically, and the existing combination table already exposes everything the panel needs.
- The real interaction risk is that the black cell's clue buttons also open the editor. The chosen design preserves editing:
  - Tapping the black-cell background selects the clue cell and defaults to the across run.
  - Tapping an across/down clue value selects that run. Tapping the already-selected clue value again opens the existing editor.
  - The panel has a direction switcher when both runs exist.
- No solver core logic (`search`, `explain`, validation) will be changed. The feature is UI state plus pure filtering helpers.

## Task 4 — Can the solver output the reason for each move?

### What already exists

- The engine already returns structured steps with technique kind, cell, run, placed digits, eliminated digits and i18n arguments.
- The UI already renders a natural-language sentence for each step kind:
  - naked single, hidden single, unique combination, combination elimination, intersection placement/removal, branch test, solved.
- Therefore, the user-facing “explain each step” capability already exists. The engine does not expose an English prose string on `SolveResult`; `StepList` composes the prose from i18n.

### What would be needed for a public/exported reason

- **Small:** expose the existing localized explanation as a string or structured object from `SolveResult` or a helper. No engine change.
- **Medium:** make every step carry complete context and align `reasonKey` with the i18n keys. Today:
  - `reasonKey` is unused by the UI, and some values do not match message keys (`stepUniqueComboAssign` vs `stepUniqueCombo`; intersection elimination has no direct key).
  - `intersection` and `guess` steps carry no `run`.
  - Coalesced `combo-elimination` steps lose their `cell`.
  - Steps do not carry a row/column or run position.
- **Large:** make the explanation log exactly reproduce the search/solution for every puzzle, including backtracking. That requires changing `explain()` from a second greedy pass into a search trace, plus handling contradictions and retractions.

### Risks

- The explanation pass can diverge from the final solution or stop on a contradiction.
- Translated prose lives in the client message catalog, not the engine.
- Changing `SolveStep` shapes would touch `StepList`, tests and any saved/recorded solve data.
- Claiming “every move is explained” would be inaccurate until the explanation pass is complete for every puzzle.

### Recommendation

Do not implement a new reason API now. If it is needed later, start with the small option (expose the existing localized explanation) and add a completeness test before claiming full coverage.

## Bundle and verification

- Before feature code: `705,583` bytes first-load uncompressed JS for `/[locale]`
  (`.next/diagnostics/route-bundle-stats.json`).
- After the clue panel and elimination feature: `712,459` bytes.
- Delta: **+6,876 bytes** (~6.7 KB). No new dependencies.
- `npm run typecheck` passes.
- `npm test` passes: 121 tests across 16 files.
- `npm run build` passes; 1,326 static pages generate.
- `tests/e2e/verify-clue-panel.ts` passes all checks at:
  - 375 × 667
  - 768 × 1024
  - 1280 × 900
- Checks covered: panel opens, no document-level horizontal overflow, 44×44 digit
  targets, known-digit filtering, elimination, show-all, per-clue reset, whole-grid
  reset, Escape, keyboard selection, click-away, and new-puzzle reset.
- The header's desktop nav was moved to the `lg` breakpoint because the 768px header
  overflowed before the feature; the tablet now uses the existing mobile menu.
