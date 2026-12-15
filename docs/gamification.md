# Kakuro World — gamification notes

KakuroSolver.com includes a Three.js island town that grows as signed-in players solve puzzles. The solver itself is unchanged: input, validation, solving, hints/replay, reveals, the daily puzzle, practice, saves and leaderboards all behave as before.

## The player experience, plainly

1. You sign in and solve a puzzle — right now that can be a custom grid, the daily challenge, or a practice puzzle.
2. The server confirms the solve and adds points to your realm. A celebration dialog opens with a short 3D animation of the newly powered building and a breakdown of the points.
3. Your island lives at `/world`. Every 30–6,500 total points lights another of the 18 buildings, from the first streetlights in Harbor Landing to Aurora Citadel on the summit. You can drag to orbit, scroll or pinch to zoom, or pick a building from the list.
4. `/stats` starts with a "Your realm" card: level, points, daily streak, powered buildings, badges and a lightweight map preview.
5. The daily page shows your active daily-challenge streak.

Signed-out visitors can still solve every puzzle, but progress is not stored. On `/world` they see a clearly labelled example island and a sign-in prompt. No modal appears after a signed-out solve, and no progress is faked.

## Where progress is stored

All permanent progress lives in Convex. The tables are additive — no existing table was changed.

- `worldProfiles` (one per `ownerKey`, where `ownerKey` is the authenticated users-table id):
  - `totalPoints`, `scoredSolves`
  - `dailyStreakCurrent`, `dailyStreakBest`, `lastDailyDateKey`
  - `updatedAt`
- `worldAwards` (the idempotency ledger):
  - `ownerKey`, `sourceType` (`daily` | `custom` | `practice` | `legacy`), `sourceKey`
  - `difficulty`, `points`, `breakdown`, `dailyStreakAfter`, `createdAt`
- `achievements` (existing table): the seven legacy codes plus `first-daily`, `daily-7` and `world-complete`.

Awards are written only inside the existing mutations:

- `convex/stats.ts` → `recordSolve` calls `applyWorldAward` for verified daily solves and custom solves.
- `convex/practice.ts` → `submitPractice` calls `applyWorldAward` only for a non-duplicate, solved attempt.
- A `practice` payload sent to `recordSolve` deliberately earns no world points; practice must pass the verified practice path.
- There is no public mutation for adding points. `api.gamification.myWorld` is a read-only query returning `null` when signed out or a full snapshot for the caller.

The check for an existing award, the profile update, the ledger insert and badge inserts happen in the same Convex mutation. Client-submitted totals, levels or building flags are never trusted.

### What counts as the same puzzle

- Daily: `sourceType: "daily"`, `sourceKey: dateKey`. Only one world award per UTC date.
- Practice: `sourceType: "practice"`, `sourceKey: puzzleId`.
- Custom: `sourceType: "custom"`, `sourceKey` is a signature of the grid dimensions, walls and clues. Entered digits on white cells are ignored, so re-solving the same grid cannot claim again. Revealing the answer never calls the reward path.
- Malformed custom grids skip only the world award; the existing solve recording still succeeds.

Custom puzzles are self-reported single-player progression: their declared difficulty is used and their size is derived from the grid. World points never feed the public leaderboards, so custom points cannot affect rankings.

## Points

Constants live in `src/lib/gamification/scoring.ts`.

- Base: easy 50, medium 90, hard 140, expert 210.
- Size bonus: `min(60, floor(playableCells / 2))`.
- Subtotal = base + size.
- Speed bonus: par seconds = `60 + playableCells × factor` (easy 6, medium 8, hard 10, expert 12). Award 30% of subtotal at or under par, 15% up to 1.5× par, otherwise 0.
- No-hint bonus: 20% of subtotal when `hintsUsed = 0` and `aiUsed = 0`.
- Daily bonus: 50% of subtotal for completing today's UTC daily puzzle.
- Daily streak bonus: `min(streakAfter × 10, 100)` points.
- Percentage bonuses are all calculated from the same subtotal and added. Each component is rounded independently and the total is their sum.

Only the first solve of today's daily challenge extends the daily streak. Consecutive UTC dates increment it; a gap resets it to 1. Archived daily puzzles can earn base/no-hint points once but no daily or streak bonus. The stored streak is shown as active only while `lastDailyDateKey` is today or yesterday (UTC); no cron is needed.

## Levels and buildings

Levels and powered buildings are derived from `totalPoints` — only points are stored. Constants live in `src/lib/gamification/catalog.ts`.

| Level | Starts at | Buildings that light up (threshold) |
|---:|---:|---|
| 1 | 0 | Streetlights (30), Harbor Pier (90) |
| 2 | 150 | Solar Cottage (150), Market Hall (230) |
| 3 | 400 | Wind Turbine (420), Water Tower (520), Workshop (650) |
| 4 | 750 | Library (780), Observatory (950) |
| 5 | 1,200 | Energy Vault (1,220), Great Bridge (1,450) |
| 6 | 1,800 | Geothermal Plant (1,840), Research Lab (2,150) |
| 7 | 2,600 | Signal Tower (2,660), Festival Hall (3,050) |
| 8 | 3,600 | Glass Conservatory (3,880) |
| 9 | 4,800 | Sky Beacon (5,200) |
| 10 | 6,500 | Aurora Citadel (6,500) |

Five districts group the 18 buildings: Harbor Landing, Solar Row, Civic Hill, Powerworks and Summit.

Changing thresholds updates existing profiles automatically on the next read because buildings and levels are derived. Changing scoring constants affects only future awards. Adding a building also needs a model/position in `WorldCanvas.tsx`, a poster position, and translated name keys.

## Achievements

Legacy codes keep their existing behaviour in `recordSolve`: `first-solve`, `fast-5x5`, `streak-7`, `streak-30`, `expert-clear`, `no-hint`, `hundred-solves`.

New world codes are evaluated in `applyWorldAward`:

- `first-daily` — first awarded daily challenge solve.
- `daily-7` — daily streak (current or best) reaches seven.
- `world-complete` — total points reach 6,500.

Every badge lights a crystal on the Badge Terrace in the 3D world. `world-complete` also shows the beacon on Aurora Citadel. Badges never gate building thresholds.

## How it is displayed

- `Solver.tsx` has one optional `onSolveRecorded` callback. It fires with the server receipt after the existing `recordSolve` call settles; it does not touch validation, solve/check logic or timers. `SolverHome`, `DailyPuzzleLoader`, `PuzzleFromLink` and `PracticeBoard` pass the receipt to `RealmFeedbackProvider`.
- `RealmFeedbackProvider` opens `ConquestModal` only for `awarded: true` receipts. The dialog has a focus trap, Escape/backdrop/close handling, scroll lock, a compact celebration-mode Three.js stage and a link to `/world`.
- `/world` (`src/app/[locale]/world/page.tsx` + `WorldPageClient.tsx`) is public and indexable. Server HTML contains the explanation, building roadmap, FAQ and WebPage/Breadcrumb/FAQ JSON-LD; personal data is loaded client-side only. Signed-in users see their snapshot, signed-out users see the labelled example island (`DEMO_TOTAL_POINTS = 2050`, 12/18 buildings).
- `/stats` adds `WorldDashboardCard` above the existing stats. Existing stat cards, recent solves and saves are unchanged.
- `/daily-kakuro` fills its streak metric from `myWorld` when signed in.

## Three.js notes

- No new runtime dependency: the project already had `three@0.180.0`.
- `WorldCanvas.tsx` is loaded with `next/dynamic` (`ssr: false`) and never imported by the layout or solver bundle. The dialog and `/world` load it on demand.
- `WorldPoster.tsx` is the lightweight SVG fallback: it renders during loading, when WebGL is unavailable/context is lost, and as the `/stats` preview.
- The full scene is procedural low-poly geometry with no textures, external models, shadow maps or postprocessing. It uses one renderer, capped pixel ratio (2 desktop, 1.5 low-power/mobile), pause when offscreen or hidden, and full disposal on unmount.
- `prefers-reduced-motion` disables camera transitions, gem bursts, water/cloud motion and damping; a static frame is rendered and manual orbit still works.
- Canvas click selection is mirrored by real DOM building buttons; the canvas wrapper carries an accessible label. All text lives in HTML overlays using next-intl.

## Backfill of existing solves

New players start from zero and need no migration. Existing accounts can have their historical `solves` rows converted once with the internal backfill; it is never run automatically.

1. Run a dry run first and inspect `checked`, `awardedOwners`, `solvedAwards` and `points`:

   `npx convex run gamificationBackfill:run '{"apply":false}'`

2. Run for real:

   `npx convex run gamificationBackfill:run '{"apply":true}'`

   If `isDone` is false, call again with the returned cursor, e.g. `'{"apply":true,"cursor":"..."}'`.

Use `--prod` when targeting the production deployment. The backfill is idempotent: owners that already have a `worldProfiles` row are skipped. It processes up to 1,000 historical solves per owner, dedupes daily awards by date, reconstructs the daily streak from verified daily dates, uses recorded difficulty and hints (base + no-hint only, because old solves did not store grids), and inserts any newly deserved world badges. Daily awards use the same date-key source as live daily awards, so a date already backfilled will not award again.

## Checks

- `npm run typecheck`
- `npm test` (unit, SEO, hreflang, sitemap, i18n guards)
- `npm run test:convex` (reward, dedupe, streak, practice authority, owner isolation, backfill)
- `npm run build`
- Browser smoke at 320/375/768/1280 px for `/`, `/world`, `/stats`, `/daily-kakuro`, including reduced motion and WebGL-unavailable fallback.

## Deploy order

1. Regenerate Convex types (`npx convex codegen` or `npx convex dev`) and review generated diffs.
2. Deploy the additive schema and functions (`npm run convex:deploy` or your normal Convex deploy).
3. Optionally run the backfill dry run, then apply, repeating with cursors until `isDone`.
4. Deploy the Next.js app; verify `/world` in the sitemap and submit the new URLs with IndexNow if desired.
5. Confirm existing solver flow, daily page, support prompt, stats, leaderboards and `/world` on the live site.
