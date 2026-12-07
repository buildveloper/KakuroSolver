# Pencil marks on the grid — implementation notes

Date: 2026-12-07
Branch: `feature/pencil-marks` (from `main`)

## Assumptions

These are the decisions taken where the brief left room. Each one lists why.

1. **Marks are contextual to the selected clue's run.**
   Candidates only exist relative to a clue's valid digit sets, so marks are
   drawn for the cells of the selected across/down run and nowhere else. That
   also keeps a 9×9 phone grid from turning into a wall of digits.

2. **A removal is run-scoped, and that is the single shared state.**
   Clicking a digit rules it out of the selected clue; it is struck through in
   every cell of that run that could hold it. This is exactly what the side
   list's "Ruled out" control already means, and it is the only model where a
   click on a cell can drive the combination list. Per-cell marks could not
   filter combinations, so the two modes could not have shared one state.

3. **Ruled-out digits stay visible (struck through), they are not hidden.**
   "Click again to restore" is only possible if the mark is still there to
   click. This mirrors the side list, which also renders ruled-out digits with
   `line-through` rather than removing them.

4. **In-cell marks are read-only; the click target is a 44px palette.**
   A 3×3 layout inside a 30–40px cell gives 10–13px targets, below the 24px
   WCAG 2.5.8 minimum and unusable on a phone. The brief explicitly allows "a
   larger tap target". The palette sits in the clue panel, shows the same
   digits with the same struck state, and does the toggling. It also keeps the
   cell's markup unchanged, so no `<button>` is nested inside the cell button
   and the existing e2e selectors still work.

5. **The candidate set is the intersection of the cell's runs.**
   For each run: union of the digits in the combinations that survive the
   digits already placed. A cell in two runs shows only the digits in both.
   A run whose clue is still empty (no masks yet) is treated as unconstraining,
   otherwise every mark would vanish while a grid is being entered.

6. **Marks are hidden after Solve.**
   Once the solver reveals the solution, cells show values; showing derived
   candidates on top would be noise and could contradict the replay.

7. **Marks do not survive a reload.**
   The hard rule forbids cookies/localStorage, and nothing is sent to a server.
   Eliminations are in-memory only, as they were before this feature.

8. **The digit keypad stays left-to-right in RTL locales.**
   The page keeps its RTL layout; only the 3×3 mark layer is pinned to `ltr` so
   1–9 keep their conventional keypad positions.

9. **The mode choice is memory-only for the tab session.**
   `useMarkMode` uses `useSyncExternalStore` with a module-level value, the
   pattern already used by `src/lib/consent.ts` (minus storage). It survives
   panel close/reopen and client-side navigation, and resets on a full reload.

10. **No `three.js`.**
    `three` is already in `package.json` but is not imported anywhere in
    `src/`. Rendering a 3×3 text grid in WebGL would add a canvas per cell,
    break text selection/zoom/contrast, and add far more bundle weight than the
    6 KB this feature costs. It is not needed.

11. **Existing e2e updated, no existing behaviour removed.**
    Grid marks are the default, so `tests/e2e/verify-clue-panel.ts` now clicks
    `Side list` before exercising the combination chips. Everything it asserted
    before still exists and still passes.

## What was built

New:

- `src/lib/kakuro/marks.ts` — pure candidate calculation:
  `runCandidateDigits`, `marksForRun`, `CellMarks`.
- `src/lib/kakuro/markMode.ts` — session-only grid/list store.
- `src/components/grid/PencilMarks.tsx` — read-only 3×3 layer, font clamped to
  8–12px by cell size.
- `src/components/solver/MarkPalette.tsx` — 44px digit toggles, roving
  arrow-key focus.
- `tests/unit/marks.test.ts`, `tests/unit/elimination-history.test.ts`,
  `tests/e2e/verify-pencil-marks.ts`.

Changed:

- `src/lib/kakuro/eliminations.ts` — `EliminationHistory`,
  `commitEliminations`, `undoEliminations`, `emptyHistory`, `MAX_HISTORY = 50`.
- `src/components/grid/KakuroGrid.tsx` — optional `marks` prop and a
  `whiteMarks` accessible label; the value branch still wins, so a mark never
  covers a digit.
- `src/components/solver/Solver.tsx` — derives marks, owns the history state,
  Undo button handler, Ctrl/Cmd+Z listener (ignored while a field has focus),
  and a persistent polite live region for "7 removed from this cell".
- `src/components/solver/ClueCombinationPanel.tsx` — Grid marks / Side list
  toggle, palette in grid mode, combination chips and "Ruled out" row in list
  mode, Undo button in both.
- `messages/<locale>/common.json` (24) — 11 new `solver` keys, 1 new `a11y`
  key.

Not touched: `src/lib/kakuro/solver.ts`, `grid.ts`, `combinations.ts`, any
route under `src/app`, sitemap, canonical/hreflang/structured data,
`package.json`.

## What was tested and how

Commands and real output:

- `npm run typecheck` — passed (no output).
- `npm test` — **142 tests passed across 18 files** (baseline: 122 / 16).
  The 20 new tests cover the two-run intersection, known-digit narrowing, filled
  cells being omitted, struck digits, eliminations of the crossing run being
  ignored, the "no combination survives" case, non-mutation, history push/cap/
  no-op, undo, and undo of both reset buttons.
- `npm run i18n:check` — **21 tests passed across 3 files**; key parity,
  placeholders and the <25% untranslated ratio all hold (worst locale is now
  ~8%).
- `npm run build` — passed, **1,326 static pages** generated.
- Bundle (`/[locale]` first-load uncompressed JS,
  `.next/diagnostics/route-bundle-stats.json`):
  **712,459 → 718,461 bytes, +6,002 bytes (+5.9 KB)**. No new dependency.
- `node --experimental-strip-types tests/e2e/verify-clue-panel.ts` — all
  21 checks pass at 375×667, 768×1024 and 1280×900.
- `node --experimental-strip-types tests/e2e/verify-pencil-marks.ts` — all
  checks pass at the three viewports plus an Arabic RTL pass. Covered:
  - marks appear only in the selected run and carry a screen-reader label;
  - one click removes, the digit is struck in every cell of the run, the live
    region says "N removed"; a second click restores and announces;
  - the side list shows the same `aria-pressed` state, and a side-list
    elimination comes back to the grid;
  - Undo button, Ctrl/Cmd+Z, Reset this clue and Reset all, with Undo after
    each reset;
  - Tab reaches the palette, arrows move between marks, Enter toggles;
  - palette buttons measure 44×44;
  - the mode choice survives closing and reopening the panel;
  - no document-level horizontal overflow;
  - `/ar` renders marks in LTR keypad order.

Manual visual check: 9×9 at 375×667, screenshot inspected. Marks are legible,
do not overlap, and stay inside the cells.

## What could not be verified

- **Real phones.** No physical iOS/Android device was available; Chromium
  emulation at 375×667 is the closest check. Safari's `line-through` on 8px
  text and iOS tap slop are worth a look.
- **Screen readers.** No VoiceOver/TalkBack/NVDA session. The live region,
  labels and `aria-pressed` are asserted structurally, not by listening.
- **13–21 cell grids with real clues.** Resizing the toolbar creates an empty
  grid, so a dense puzzle requires manual clue entry or a shared link. The
  font formula is tested by unit math (8px at 30px cells, 10px at 36px), but the
  densest layout was not visually inspected.
- **Other translated locales.** Only English was exercised visually; es/ja/pt/nl
  strings are hand-written and should be reviewed by a speaker.
- **Print.** The feature adds marks to the screen grid; no print rule was added
  or checked.

## Manual checklist

1. iPhone Safari at 375px: select a clue, confirm marks are readable, tap a
   palette digit, confirm the strike and the 44px target, tap again.
2. Android Chrome: same, plus check no double-tap zoom on the palette.
3. VoiceOver / TalkBack: "7 removed from this cell" announced once per toggle;
   cells read their candidates.
4. Enter a 13×13 or larger puzzle manually and confirm marks do not clip.
5. Switch to Side list and back; confirm eliminations survive.
6. Press Ctrl/Cmd+Z; confirm only the last elimination is undone and that
   typing in the clue editor still gets native undo.
7. Reset this clue / Reset all, then Undo.
8. Arabic page: confirm the 3×3 digits read 1–9 left to right while the rest of
   the page is RTL.
