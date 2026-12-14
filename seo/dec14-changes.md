# Changes — 2026-12-14

Scope: Search Console data supplied as `kakurosolver.com-Coverage-2026-12-14.zip` (Dec 2–12). No solver logic, route slug, canonical target or `noindex` rule was changed. English and Japanese copy was changed by hand; the other 22 locales keep their existing combination copy and are listed in `docs/i18n-todos.md`.

Deployed commit: `b0cd326` on `main`. The live checks below ran against `https://www.kakurosolver.com` after the deploy was visible.

## 1. Host canonicalisation

The canonical host is `https://www.kakurosolver.com`. The app is not the layer that answers the apex redirect in production: Vercel's domain redirect answers first, and it returns **308**, not 301. The app-level apex rule in `next.config.ts` is 301, but only for requests that reach Next directly (previews/self-hosting).

Raw curl (first hop, no `-L`):

```text
$ curl -sS -o NUL -w "%{http_code} -> %{redirect_url}\n" http://kakurosolver.com/
308 -> https://kakurosolver.com/

$ curl -sS -o NUL -w "%{http_code} -> %{redirect_url}\n" https://kakurosolver.com/
308 -> https://www.kakurosolver.com/

$ curl -sS -o NUL -w "%{http_code} -> %{redirect_url}\n" http://www.kakurosolver.com/
308 -> https://www.kakurosolver.com/

$ curl -sS -o NUL -w "%{http_code} -> %{redirect_url}\n" https://www.kakurosolver.com/ja
200 ->
```

Full chains (`node scripts/seo/audit-hosts.mjs`, 16 path/host combinations):

| Request | Chain | Final | Path kept |
|---|---|---|---|
| `http://kakurosolver.com/` | 308 → `https://kakurosolver.com/` → 308 → `https://www.kakurosolver.com/` | 200 | yes |
| `https://kakurosolver.com/` | 308 → `https://www.kakurosolver.com/` | 200 | yes |
| `http://www.kakurosolver.com/` | 308 → `https://www.kakurosolver.com/` | 200 | yes |
| `https://www.kakurosolver.com/ja` | 200 | 200 | — |

The same result holds for `/ja`, `/learn/four-cell-combinations` and `/kakuro-combinations/3/8`: every final path is identical, and there is no redirect loop on `www`.

**Verdict:** the host set converges on one https+www URL and preserves the path, but `http://kakurosolver.com` is two redirects and the status is 308. A single 301 is not achievable from this repository because Vercel owns the domain redirect. Changing that would require reconfiguring the domain/edge, not application code; it was not done because the approved plan was verify-and-document.

### Every page canonical + sitemap

`node scripts/seo/audit-site.mjs` crawled all **715** URLs in the live sitemap:

- one host only: `https://www.kakurosolver.com` (715/715);
- 0 URLs with a trailing slash, `/en/` prefix, private path or legacy path;
- **715/715** returned 200 without redirecting;
- **715/715** had an absolute self-referencing canonical on https+www;
- **715/715** were indexable (`noindex` absent);
- the three `/learn/<pillar>` aliases correctly canonicalise to their top-level URLs.

The sitemap already listed only final canonical URLs, so no sitemap edit was needed. `src/app/layout.tsx` now builds `metadataBase` through `siteUrl()`, so a stale apex env value cannot leak into metadata outside the locale segment.

## 2. Combination pages

### Printable cheat sheet (built accurately)

Added a server-rendered cheat sheet to:

- `/kakuro-combinations/2` … `/kakuro-combinations/9`
- `/learn/four-cell-combinations`
- `/learn/five-cell-combinations`

Each sheet contains every valid sum, the number of valid sets, every digit set, the digits always included and the digits never used. It is generated directly from `src/lib/kakuro/combinations.ts` (brute-forced and unit-tested), not copied from prose. The page also has:

- a **Print cheat sheet** button (print stylesheet hides everything except the sheet);
- a **Download CSV** button (`kakuro-{length}-cell-combinations.csv`, 21 rows for lengths 4 and 5, UTF-8 BOM);
- a link to the solver.

Playwright verified 21 rows, the download filename, the print media state (header hidden, sheet visible) and the solver link on all four target pages. `tests/unit/combination-tables.test.ts` verifies the article tables against the library.

**Content correction:** the four- and five-cell article tables were wrong. The four-cell table was wrong at sums 14, 16, 18, 21, 22, 23, 24, 25 and 26, and claimed the peak was 21/22; the correct peak is 20. The five-cell table was wrong at 20, 21, 22, 24, 26, 27, 28 and 31, and claimed a peak of 13 at 26; the correct peak is 12 at 25. The English source, the Japanese body and the numeric tables in the other translated bodies (`de es fr it ko nl pt zh-CN`) were corrected.

### Titles and descriptions (en + ja)

Rendered title limit is 60 including ` | Kakuro Solver`.

| Page | Before title | After title (rendered) | Before description | After description |
|---|---|---|---|---|
| `/kakuro-combinations/{length}` | `Kakuro {length}-Cell Combinations and Forced Digits` | `Kakuro {length}-Cell Combinations: Printable Chart` (59) | `Kakuro {length}-cell run totals, smallest to largest, with every valid digit set, the forced digits and the totals that decide one cell.` | `Every Kakuro {length}-cell run total, with all digit sets in a printable cheat sheet, a CSV download and a link to the solver.` (119) |
| `/learn/four-cell-combinations` | `Kakuro 4-Cell Combinations: Every Sum 10–30` | `Kakuro 4-Cell Combinations: Cheat Sheet` (55) | `Kakuro 4-cell combinations for every total 10 to 30: which totals are forced, which resist listing, and the subtraction check that replaces memorising.` | `All 4-cell Kakuro totals with counts, a printable cheat sheet and CSV download, plus the solver to see the subtraction check on a real grid.` (140) |
| `/learn/five-cell-combinations` | `Kakuro Five-Cell Combinations and How to Use Them` | `Kakuro 5-Cell Combinations: Cheat Sheet` (55) | `Kakuro five-cell combinations explained: why subtraction beats enumeration, how to test a single digit, and where long runs genuinely pay off.` | `Every 5-cell Kakuro total with counts, a printable cheat sheet and CSV download, plus the solver to test the subtraction technique.` (131) |

Live verification:

```text
/kakuro-combinations/4
title (59): Kakuro 4-Cell Combinations: Printable Chart | Kakuro Solver
description (119): Every Kakuro 4-cell run total, with all digit sets in a printable cheat sheet, a CSV download and a link to the solver.
canonical: https://www.kakurosolver.com/kakuro-combinations/4
robots: index, follow
cheat-sheet: true

/learn/four-cell-combinations
title (55): Kakuro 4-Cell Combinations: Cheat Sheet | Kakuro Solver
description (140): ...
cheat-sheet: true
```

Other 22 locales keep the old combination title/description; the four new cheat-sheet UI labels are English placeholders there. Both are recorded in `docs/i18n-todos.md`.

## 3. Mobile snippets and Core Web Vitals

### Snippet truncation

The supplied Coverage export is aggregate-only, so mobile snippets were checked against the character limits used by the project (title ≤60, description ≤155) across all 715 sitemap URLs. Google truncates by pixel width at 375px; that cannot be reproduced exactly without Google's font/layout, so this is a character proxy, not a SERP screenshot.

Before this change: 200 titles over 60, 179 descriptions over 155 and 27 titles repeating the brand. After: **185 titles, 158 descriptions and 2 double-brand titles**, and **0 English title/description overages**. The remaining overages are localized copy. The largest groups:

| Pattern | URLs over | Longest |
|---|---:|---:|
| Localized `/practice` titles | 18 | 82 |
| Localized homepage titles | 14 | 83 |
| Localized article titles (13 templates) | 3–8 each | 89 |
| Localized `/kakuro-combinations/N` descriptions | 32 | 168 |
| Localized article descriptions (9 templates) | 5–6 each | 203 |

These are listed for native review in `docs/i18n-todos.md`; no machine translation was added.

English fixes: the practice and techniques titles plus 13 article titles were shortened; the four-/five-cell titles were rewritten as part of the combination work; two further article titles and the sponsor page were rephrased so they no longer repeat “Kakuro Solver”; the contact page got its own short description instead of inheriting the 188-character site description.

### Lighthouse mobile (live)

Run with Lighthouse 12.6.0, `--form-factor=mobile`, mobile screen emulation, simulated throttling, against production.

| Route | Performance | LCP | CLS | TBT | Accessibility | SEO |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 72 | 2.73 s | 0 | 796 ms | 88 | 100 |
| `/kakuro-combinations/4` | 72 | 1.67 s | 0.0001 | 1,305 ms | 100 | 100 |
| `/learn/four-cell-combinations` | 61 | 3.02 s | 0 | 2,479 ms | 100 | 100 |
| `/ja` | 63 | 2.81 s | 0 | 1,314 ms | 88 | 100 |

The first live combination run hit a serverless cold start (FCP 7.1 s); the warm run above is the representative one. CLS is effectively zero on every route.

**Lab INP** (375×812, 4× CPU throttle, real clicks on Solve, Print/Download, menu; Event Timing p98):

| Route | Interactions | p98 | Max |
|---|---:|---:|---:|
| `/` | 6 | 112 ms | 112 ms |
| `/kakuro-combinations/4` | 6 | 56 ms | 56 ms |
| `/learn/four-cell-combinations` | 6 | 32 ms | 32 ms |
| `/ja` | 6 | 64 ms | 64 ms |

This is lab INP, not CrUX field INP. All measured interactions are in the “good” range (<200 ms).

**Easy wins applied:** English snippet lengths, the double-brand sponsor title, the contact description, and `--color-ink-faint` darkened from `#857f73` to `#736d61` (3.55:1 → 4.59:1 on paper, 4.88:1 on cards) so normal text clears 4.5:1. Accessibility rose to 100 on the content pages. The solver pages stay at 88 because of the grid's ARIA roles and 38×19 clue sub-targets; changing those would touch solver UI, so they were not changed.

**Not fixed:** LCP and TBT remain above the “good” thresholds on the article and homepage. The LCP element is the hero paragraph, and most of its delay is main-thread/render delay from the solver/Convex client bundle, not an image or font request. Fixing it means code-splitting or deferring the solver, which is outside “easy wins” and outside the no-solver-logic constraint. CLS is already 0.

## 4. Japanese

Live `/ja`:

| Item | Before | After |
|---|---|---|
| Title | `カックロソルバー｜無料・手順まで全部見える` | `かるくそるばー｜無料カックロソルバー・手順表示` (23) |
| Description | `無料のカックロソルバー。数字を入れるか写真を撮るだけで解答が出て、使った手順を1つずつ確認できます。組み合わせ表つき。` | `かるくそるばー（カックロソルバー）は無料。数字を入れるか写真を撮るだけで、解答と使った手順を1つずつ確認できます。組み合わせ表つき。` (66) |
| H1 | `解き方を示すカックロソルバー` | `かるくそるばー（カックロソルバー）— 解き方を表示` |

`かるくそるばー` is treated as the intentional phonetic query form, with `カックロソルバー` kept alongside it. The exact strings and the other Japanese combination/article strings that need a native pass are listed in `docs/i18n-todos.md`. The Japanese four- and five-cell article title tags now promise the printable table; their body tables were corrected with the rest.

## Files changed

- `src/components/combinations/CombinationCheatSheet.tsx`, `CheatSheetActions.tsx`
- `src/app/[locale]/kakuro-combinations/[length]/page.tsx`, `src/components/content/ArticleView.tsx`
- `src/app/globals.css` (print rules, ink-faint contrast)
- `src/app/layout.tsx` (metadataBase through `siteUrl`)
- `src/app/[locale]/contact/page.tsx`, `src/app/[locale]/sponsor/page.tsx`
- `messages/en/common.json`, `messages/ja/common.json`, and the four new keys in the other 22 locales
- `content/articles/seo.ts`, `content/articles/bodies/supporting-a.ts`, `content/articles/i18n/{de,es,fr,it,ja,ko,nl,pt,zh-CN}.json`
- `docs/i18n-todos.md`
- `scripts/seo/audit-hosts.mjs`, `audit-site.mjs`, `audit-coverage.mjs`, `audit-snippets.mjs`
- `tests/unit/combination-tables.test.ts`, `tests/unit/seo-meta.test.ts`, `tests/unit/redirects.test.ts`
- `tests/e2e/verify-combinations.ts`, `tests/e2e/measure-inp.ts`
- `package.json` (`seo:hosts`, `seo:audit`, `seo:coverage`, `seo:snippets`, `seo:inp`, `seo:combinations`)

## What could not be verified

- **Field Core Web Vitals / CrUX INP.** Only live Lighthouse and lab Event Timing are available here; no CrUX/PSI API key was supplied. The INP figures above are real measured interactions, but they are lab data.
- **Google's mobile pixel truncation.** The snippet audit is a 60/155-character check, not a screenshot of Google's SERP.
- **A single 301 for the apex/http hosts.** Vercel returns 308 and `http://apex` takes two hops; application code cannot change the domain-level response.
- **Search Console reindexing.** The 912/899/427 figures are the supplied Dec-14 export; nothing here claims they changed.
- **URL-level attribution of the coverage counts.** The supplied zip has no URL column (see `seo/indexing-update.md`).
- **Non-English snippet lengths.** 185 titles and 158 descriptions remain over the character limits in localized copy; they are listed by template for native review.
- **Full `next build` locally.** The known Next 16 `_global-error` prerender bug still reproduces; the documented compile-only workaround was used for local verification, and the Vercel production build deployed successfully.
- **Cheat-sheet labels in 22 locales.** English placeholders until translated.
