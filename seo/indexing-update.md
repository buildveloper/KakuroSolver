# Indexing update — Dec 2026 coverage export

Property: `https://www.kakurosolver.com/`
Export: `kakurosolver.com-Coverage-2026-12-14.zip`

## Data limitation

The supplied zip contains four aggregate files only: `Chart.csv`, `Critical issues.csv`, `Metadata.csv` and `Non-critical issues.csv`. **There is no URL column**, so it is not possible to list the actual URLs behind the three counts or to compute exact per-pattern counts from GSC. The previous export had the same limitation.

Published counts:

| Reason | Pages |
|---|---:|
| Excluded by `noindex` tag | 912 |
| Page with redirect | 899 |
| Alternate page with proper canonical tag | 2 |
| Discovered — currently not indexed | 427 |
| Crawled — currently not indexed | 22 |

Everything below therefore separates:

1. **published GSC counts** (facts from the export);
2. **code-derived URL inventory** (what the repository can prove);
3. **live samples** (what the site actually serves).

No `noindex` rule was added, removed or changed in this work.

## 1. Excluded by noindex — 912

### Code-derived inventory

| Pattern | URLs | Code reason | Intentional? |
|---|---:|---|---|
| Untranslated non-pillar article locales | 395 | `ArticleView` / `articleMetadata`: English prose under a foreign prefix gets `robots: { index:false, follow:true }` | Yes |
| Untranslated top-level pillar locales | 42 | `how-to-solve-kakuro`, `kakuro-combinations`, `kakuro-techniques` pages set the same noindex unless `translatedLocalesFor()` includes the locale | Yes |
| Untranslated `/learn/<pillar>` aliases | 42 | Same translation gate on the alias route | Yes |
| Utility routes (`login`, `signup`, `stats`, `admin`) × 24 | 96 | `robots: { index:false, follow:false }` + `canonicalOnly()` | Yes |
| **Derived total** | **575** | | |
| `/puzzle/<code>` share links | unbounded | `robots: { index:false, follow:true }` and `Disallow: /puzzle/` | Yes |

The remaining **337** of the published 912 cannot be attributed without the URL list. Likely candidates are historical `/puzzle/*` URLs and old URLs from before the current route set, but that is an inference, not a GSC fact. The export does not prove it.

### Live samples

| URL | Status | Robots | Canonical | In sitemap | Linked internally |
|---|---:|---|---|---|---|
| `/ja/login` | 200 | `noindex, nofollow` | self | no | no |
| `/ar/learn/kakuro-vs-sudoku` | 200 | `noindex, follow` | self | no | no |
| `/puzzle/test` | 404 | `noindex` | homepage | no | no |

### Verdict

All patterns found in code are intentional and correct:

- utility pages have no search value;
- `/puzzle/*` is user-generated share content and is also disallowed;
- untranslated article locales serve the English body, so indexing them would create duplicates.

**No content page was found that should be indexable but is noindexed.** Nothing was removed from the index. If the missing 337 URLs are supplied, the first check should be whether they are old `/puzzle/*` links; do not change the current rules without that list.

## 2. Page with redirect — 899

The export does not itemise the 899. The live redirect inventory has these patterns:

| Pattern | Behaviour | Live sample | In sitemap | Linked internally |
|---|---|---|---|---|
| `http://kakurosolver.com/*` | 308 → `https://kakurosolver.com/*` → 308 → `https://www...` | `/`, `/ja`, article, sum page | no | no |
| `https://kakurosolver.com/*` | 308 → `https://www.kakurosolver.com/*` | `/learn/four-cell-combinations` | no | no |
| `http://www.kakurosolver.com/*` | 308 → `https://www.kakurosolver.com/*` | `/` | no | no |
| `/en` and `/en/*` | 301 → unprefixed path | `/en/ja` → `/ja` | no | no |
| `/pricing` and locale variants | 301 → locale home | `/pricing` → `/`, `/ja/pricing` → `/ja` | no | no |
| `/refunds` and locale variants | 301 → locale terms | `/refunds` → `/terms`, `/ja/refunds` → `/ja/terms` | no | no |
| Trailing slash | 308 → non-slash path | `/learn/four-cell-combinations/` | no | no |

The Vercel domain layer answers the host forms; the app only sees the `/en`, `/pricing`, `/refunds` and trailing-slash rules. `http://kakurosolver.com` is two redirects, not one.

### Sitemap and internal links

- The live sitemap contains **715 URLs, one host (`https://www.kakurosolver.com`), zero off-host URLs**.
- None of the 715 sitemap URLs redirect; all are self-canonical and indexable.
- The crawl of all 715 pages found **zero internal links** to `/en/*`, `/pricing`, `/refunds` or trailing-slash URLs.
- The Performance export examples still show why the count exists: of 97 recorded pages, **37 use the apex host, 1 uses `http://`** and 2 are legacy redirect paths (export dated 2026-12-07, covering Dec 2–5).

**Changes made:** none were required — the sitemap already points only at final URLs and no internal link pointed at a redirect. A guard test in `tests/unit/redirects.test.ts` now fails if source/content gains a non-www host, `/en/*`, `/pricing` or `/refunds` link.

The sitemap cannot fix the remaining redirects: they are old indexed URLs and host variants, not sitemap entries. The only real fix for a single 301 is the Vercel domain configuration, which application code cannot change.

## 3. Discovered — currently not indexed — 427

### Most likely pattern

The largest indexable family is `/kakuro-combinations/[length]/[sum]`:

- 120 valid length/sum pairs × 24 locales = **2,880 URLs**;
- they are deliberately **not** in the sitemap (documented in `src/app/sitemap.ts`);
- each is linked from its sitemap-listed length page through the table and the `ItemList` schema.

That does not prove the 427 are all sum pages. It is the only family large enough and the only one intentionally left out of the sitemap.

### Live samples

| URL | Status | Indexable | In sitemap | Linked internally |
|---|---:|---|---|---|
| `/kakuro-combinations/4/20` | 200 | yes | no | yes |
| `/kakuro-combinations/3/8` | 200 | yes | no | yes |
| `/ja/learn/kakuro-rules` | 200 | yes | yes | yes |
| `/learn/kakuro-solver-guide` | 200 | yes | yes | yes |

### Recommendations

- **Stronger internal links:** only the sum pages that already show impressions and rank are worth extra links. In the Performance export those are `/kakuro-combinations/3/8` (8 impressions, position 4) and `/kakuro-combinations/5/31` (1 impression, position 3). If they are still not indexed after the next 4–6 weeks, add a contextual link from the matching three-cell/five-cell article. Do not add thousands of generated links.
- **Keep out of the sitemap:** adding all 2,880 sum URLs (120 per locale × 24) would spend the URL budget on the long tail; the length hubs already expose them. Revisit only with a URL-level export showing a specific sum page has demand.
- **Low value:** deep sums with no impressions and the generic localized boilerplate pages that serve identical UI. They are already reachable; forcing more links is unlikely to change quality assessment.

**Changes made:** none. No new URLs, no mass internal links.

## Changes and tests

- No `noindex` change.
- No sitemap change (it was already 715 final URLs on one host).
- No internal-link target changes (none pointed at a redirect).
- Added `scripts/seo/audit-hosts.mjs`, `audit-site.mjs`, `audit-coverage.mjs` and `audit-snippets.mjs`.
- Added the non-www/legacy-link guard in `tests/unit/redirects.test.ts`.
- Live crawl on the deployed commit: 715/715 pages 200, self-canonical on https+www, no noindex.

## What could not be verified

- **The actual URLs** behind the 912/899/427 counts; the export has no URL column.
- **Exact per-pattern counts** for redirects and discovered-not-indexed; the tables above are live samples plus code inventory, not GSC attribution.
- **The 337 unexplained noindex URLs.** The current code explains 575. Do not change rules until the URL list is available.
- **Whether Google will recrawl and index the changed pages.** That needs 2–6 weeks and a fresh export.
- **A single 301 for the apex/http hosts.** Vercel returns 308; the app cannot change the domain-level response.
- **Search Console “Request indexing” outcomes.** Those were not submitted from here.
