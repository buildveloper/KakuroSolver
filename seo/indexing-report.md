# KakuroSolver — Indexing and technical SEO audit

Date: 2026-12-07  
Property: `https://www.kakurosolver.com/`  
Data: Google Search Console Coverage and Performance exports dated 2026-12-07, covering 2026-12-02 to 2026-12-05 (four days).

## 1. Evidence and limitations

### What was used

- GSC Coverage export: `coverage/Critical issues.csv`, `coverage/Chart.csv`, `coverage/Metadata.csv`.
- GSC Performance export: `performance/Pages.csv`, `performance/Queries.csv`, `performance/Countries.csv`, `performance/Devices.csv`, `performance/Chart.csv`.
- Source review of the Next.js routes, metadata, sitemap, robots, middleware, article translation data and IndexNow script.
- Live HTTP checks with `curl` on 2026-12-07.
- The live sitemap and page metadata were not crawled in full for this report; the counts below are code-derived, and the status/redirect checks are live.

### Critical limitation

The Coverage export is **aggregate-only**. `coverage/Critical issues.csv` gives the reasons and page counts (904, 608, 1,070) but **not the URLs**. Therefore:

- The exact URL-by-URL attribution of the 904 noindex pages, 608 redirect pages and 1,070 crawled-not-indexed pages cannot be proven from this export.
- This report separates what is proven by code and live checks from what is inferred.
- If a URL-level Coverage export is supplied later, each pattern below can be replaced with exact counts. Do not treat the inferred pattern counts as GSC facts.

## 2. URL inventory by template (code-derived)

| Template | Count | Indexable | Noindex | Redirecting | Thin / duplicate risk |
|---|---:|---:|---:|---:|---|
| Static routes × 24 locales | 312 | 312 | 0 | 0 | Low–medium; localized boilerplate |
| `/kakuro-combinations/[length]` × 24 | 192 | 192 | 0 | 0 | Medium; one sentence + table |
| `/kakuro-combinations/[length]/[sum]` × 24 | 2,880 | 2,880 | 0 | 0 | **High**; ~45 words, two variable substitutions |
| `/learn/[slug]` × 24 | 720 | 283 | 437 | 0 | 437 are English prose under foreign prefixes |
| `/login`, `/signup`, `/stats`, `/admin` × 24 | 96 | 0 | 96 | 0 | Intentional utility pages |
| `/puzzle/[code]` | unbounded | 0 | all | 0 | Intentional; also robots-disallowed |
| Legacy `/pricing`, `/refunds` + locale variants | ~48 | 0 | 0 | all | Historical URLs |
| `/en` locale alias | unbounded | 0 | 0 | all | Locale normalization |
| **Sitemap total** | **787** | **787** | **0** | **0** | Excludes the 2,880 sum pages by design |

Static routes included in the sitemap: `/`, `/daily-kakuro`, `/practice`, `/tools`, `/kakuro-combinations`, `/how-to-solve-kakuro`, `/kakuro-techniques`, `/learn`, `/leaderboards`, `/sponsor`, `/contact`, `/privacy`, `/terms`.

Indexable total (excluding unbounded `/puzzle/*`): 312 + 192 + 2,880 + 283 = **3,667**. Addressable total: about **4,200** before `/puzzle/*`.

GSC reports 326 indexed / 2,582 not indexed. The site has substantially more code-addressable URLs than GSC has discovered or reported. That is consistent with a small, recently launched site, but it is not proof of crawl budget or quality; it is simply the arithmetic.

## 3. The 904 “Excluded by noindex” pages

### Proven by code

| Pattern | Count | Directive | Intentional? |
|---|---:|---|---|
| Untranslated `/learn/[slug]` locales | 437 | `noindex, follow` | Yes |
| `/login`, `/signup`, `/stats`, `/admin` × 24 | 96 | `noindex, follow: false` | Yes |
| **Total explained** | **533** | | |
| `/puzzle/[code]` | unbounded | `noindex, follow: true` + robots-disallowed | Yes |

The 437 article URLs are noindex because `getLocalizedArticle()` falls back to the English body when a locale has no translated prose. Serving that English body at `/ja/learn/...` is duplicate content, so `articleMetadata()` sets `noindex` and the sitemap/IndexNow exclude the URL. This is deliberate and correct until a translation exists.

### Not proven by this export

The remaining **371** noindex pages (904 − 533) cannot be identified from the aggregate Coverage export. Candidate patterns to check when a URL-level export is available:

- Previously crawled `/puzzle/[code]` URLs. Note: because `/puzzle/` is robots-disallowed, Google normally reports these as “Blocked by robots.txt”, not “Excluded by noindex”. Do not assume they are the 371.
- Historical URLs from a previous site or an earlier sitemap.
- `/en/...` aliases or other locale-prefixed URLs that now render a noindex page.

**Conclusion:** 533 of the 904 are explained and intentional. The other 371 are not explained by the current export. No content page was found in the code that is wrongly noindexed. If a URL-level export shows a real content page with noindex, it should be audited before any change.

### Should any noindex page be indexed?

- Utility pages: no.
- `/puzzle/[code]`: no; these are user-generated share links and are also disallowed.
- Untranslated articles: no, unless the locale gets a real translation. Indexing the English fallback under a foreign prefix would create duplicates, not value.
- The three pillar `/learn/...` duplicates are currently indexable, not noindex. They will be consolidated by canonical, not noindexed, in the approved change.

## 4. The 608 “Page with redirect” pages

### Live redirect results (2026-12-07)

| Requested URL | Status | Location |
|---|---:|---|
| `http://kakurosolver.com/` | 308 | `https://kakurosolver.com/` |
| `https://kakurosolver.com/` | 308 | `https://www.kakurosolver.com/` |
| `http://www.kakurosolver.com/` | 308 | `https://www.kakurosolver.com/` |
| `https://www.kakurosolver.com/` | 200 | — |
| `https://www.kakurosolver.com/en/` | 308 | `https://www.kakurosolver.com/en` |
| `https://www.kakurosolver.com/en` | 307 | `https://www.kakurosolver.com/` |
| `https://www.kakurosolver.com/learn/three-cell-combinations/` | 308 | `https://www.kakurosolver.com/learn/three-cell-combinations` |
| `https://www.kakurosolver.com/pricing` | 301 | `https://www.kakurosolver.com/` |
| `https://www.kakurosolver.com/ja/pricing` | 301 | `https://www.kakurosolver.com/ja/` |
| `https://www.kakurosolver.com/ja/` | 308 | `https://www.kakurosolver.com/ja` |
| `https://www.kakurosolver.com/es/pricing` | 301 | `https://www.kakurosolver.com/es/` |
| `https://www.kakurosolver.com/refunds` | 301 | `https://www.kakurosolver.com/terms` |
| `https://www.kakurosolver.com/ja/refunds` | 301 | `https://www.kakurosolver.com/ja/terms` |

### What this proves

1. The final canonical host is `https://www.kakurosolver.com` (200).
2. `http://kakurosolver.com/` takes **two hops**: http→https apex (308), then apex→www (308). It is not a single-hop 301.
3. `https://kakurosolver.com/` and `http://www.kakurosolver.com/` reach www in one 308 hop. They are permanent redirects, but not 301.
4. `/en` is a **307** temporary redirect to `/`; `/en/` is a 308 to `/en` and then a 307 to `/`. That is a two-hop chain.
5. `/ja/pricing` and `/es/pricing` chain through a trailing-slash redirect: 301 to `/ja/` or `/es/`, then 308 to `/ja` or `/es`.
6. `/refunds` and localized refunds are single-hop 301s to terms. Good.

### Why the GSC redirect count is large

The performance export shows that Google still records impressions for redirecting URLs, including:

- `http://kakurosolver.com/` — 5 impressions.
- `https://kakurosolver.com/` — 2 impressions.
- `https://kakurosolver.com/learn/kakuro-speed-tips` — 3 impressions.
- `https://kakurosolver.com/learn/kakuro-beginner-mistakes` — 2 impressions.
- `https://kakurosolver.com/learn/unique-sums-in-kakuro` — 2 impressions.
- Multiple `https://kakurosolver.com/...` locale pages — 1 impression each.
- Multiple `https://kakurosolver.com/.../refunds` pages — 1 impression each.

These are evidence that apex/http URLs are still in Google’s index or serving impressions. The aggregate Coverage export does not itemize the 608, so the exact contribution of host variants, trailing slashes, `/en`, legacy `/pricing`/`/refunds` and historical URLs cannot be quantified.

### Internal links and sitemap

A source search found no internal links to `/pricing`, `/refunds`, `/en/`, `http://kakurosolver.com`, `https://kakurosolver.com` or trailing-slash URLs in `src/` or `content/`. The sitemap uses `https://www.kakurosolver.com` and no trailing slash. The redirecting URLs in GSC are therefore historical/host-level, not current internal links.

### Fixes

Code-fixable now:

- `src/proxy.ts`: change the pricing target from `${keep}/` to `${keep}` so `/ja/pricing` goes directly to `/ja`, not `/ja/`.
- `src/proxy.ts`: add a permanent redirect for `/en` and `/en/*` to the unprefixed path, so the locale alias is not a 307.
- `scripts/setup-vercel-domain.mjs`: it currently adds `www` with a redirect to the apex, the opposite of the live/canonical host. Change it to make the apex the redirecting domain and `www` the canonical.
- Add `scripts/seo/check-redirects.mjs` to assert the expected final host and single-hop behavior; report 308 vs 301 explicitly.

Host-level, manual:

- Make `http://kakurosolver.com/*` go directly to `https://www.kakurosolver.com/*` in one hop.
- Make `https://kakurosolver.com/*` go to `https://www.kakurosolver.com/*` with a permanent redirect. The live behavior is 308; if 301 is mandatory, change it at the host/Vercel level. Code cannot change Vercel’s automatic host redirect status.
- Keep `https://www.kakurosolver.com` as the only 200 host.

## 5. The 1,070 “Crawled — currently not indexed” pages

### Most likely template

The `/kakuro-combinations/[length]/[sum]` family is the only template large enough to dominate the report:

- 120 valid (length, sum) pairs × 24 locales = **2,880 URLs**.
- Each page has:
  - one H1,
  - one ~40-word description with two variable substitutions,
  - three numeric stats,
  - a list of digit sets,
  - a shared “How to use this” paragraph,
  - prev/next links,
  - an ad slot.
- Two sibling pages differ mainly by the sum and the resulting digit sets. The prose is otherwise identical.
- The pages are indexable, internally linked from the length pages, and intentionally excluded from the sitemap.

The export does not itemize the 1,070, so this is an inference, not a GSC-proven attribution. The performance export shows some sum pages are indexed and ranking:

- `/kakuro-combinations/3/8` — 8 impressions, position 4.
- `/kakuro-combinations/5/31` — 1 impression, position 3.

That means the family is not uniformly rejected. Some pages have demand and rank; others are likely being crawled and assessed as low-value.

### Recommendation (approved)

**Improve content, keep URLs.** Do not mass-delete, noindex, canonicalize or 301 the sum pages.

Add to each sum page:

1. A computed “What this total tells you” section:
   - unique vs multiple combinations,
   - digits in every combination,
   - digits in no combination,
   - per-digit frequency across the valid sets,
   - a plain-language implication for solving.
2. A worked example using the first valid set.
3. A compact sibling-sums table for the same length, with links.
4. A link to the relevant two-/three-/four-/five-cell guide or the unique-sums guide.
5. ICU pluralization instead of “combination(s)”.

Keep the sum pages out of the sitemap for now. The 8 length pages remain the discovery hubs. Re-evaluate in 4–6 weeks with a URL-level GSC export.

### Other templates

| Template | Recommendation | Reason |
|---|---|---|
| Static/locale pages | Keep | Translated UI and unique purpose |
| Length pages | Keep; add internal links to improved sum pages | Hub pages with a real table |
| Articles | Keep; noindex untranslated locales | Translation gate is correct |
| Utility pages | Keep noindex | No search value |
| Pillar duplicates | Canonicalize `/learn/...` to top-level (approved) | Same body at two URLs |
| Sum pages | Improve content, keep URLs | Largest thin family; some pages already rank |

## 6. Canonical host and self-canonicals

### Canonical host

- Code canonical origin: `https://www.kakurosolver.com` (`NEXT_PUBLIC_SITE_URL` and `src/lib/seo.ts`).
- Live final host: `https://www.kakurosolver.com` returns 200.
- `https://kakurosolver.com` and `http://www.kakurosolver.com` redirect to www (308).
- `http://kakurosolver.com` takes two hops (http→https apex, then apex→www).
- The GSC duplicate signal `http://kakurosolver.com/` is consistent with that two-hop chain. Google is still recording 5 impressions for the http URL.
- The repo’s `scripts/setup-vercel-domain.mjs` is wrong: it adds `www` with a redirect to the apex. Fix the script to match the live/canonical www host. The live dashboard is already in the correct direction, but the script would recreate the wrong configuration if run again.

#### Critical live finding: the production sitemap and canonicals use the apex

The live sitemap at `https://www.kakurosolver.com/sitemap.xml` returns 200 and contains **787 URLs on `https://kakurosolver.com`** (the apex), and the sampled pages return a canonical on the apex too. The apex redirects to www with a 308. That means:

- Every URL in the sitemap redirects to the final host.
- Every declared canonical redirects to the final host.
- This is stronger evidence for the “Page with redirect” and duplicate-host reports than the earlier code-only assumption.

The repository default is www, but the live deployment is evidently built with `NEXT_PUBLIC_SITE_URL=https://kakurosolver.com` (or an equivalent production override). **Fix the Vercel production environment variable to `https://www.kakurosolver.com` and redeploy.**

The code now also normalises any `kakurosolver.com` or `www.kakurosolver.com` value to `https://www.kakurosolver.com` in `siteUrl()`, the sitemap, canonicals and the IndexNow payload. The next deploy should therefore emit www even if the variable is still apex. Set the variable to www as well so the deployment configuration and the code agree.

Then re-run `npm run seo:postdeploy`; it fails if the sitemap is not on the www host or a sampled canonical is not on the www host. Do not change the code canonical to the apex.

### Self-referencing canonicals

All content routes call `alternatesFor(path, locale)` and return a self-canonical. The five noindex utility routes inherit the layout default `alternatesFor("/", locale)`, so they currently canonicalize to the locale home and advertise a 24-language cluster:

- `/[locale]/admin`
- `/[locale]/login`
- `/[locale]/signup`
- `/[locale]/stats`
- `/[locale]/puzzle/[code]`

They are noindex, so the impact is contained, but they are not self-canonical. Add `canonicalOnly(path, locale)` and use it on those routes. Keep them noindex.

### Sitemap

- 787 URLs: 312 static + 192 lengths + 283 articles.
- No `/login`, `/signup`, `/stats`, `/admin`, `/puzzle/*`, noindex article locales or redirecting URLs.
- No `/en/...` and no trailing slashes.
- `alternates.languages` is present but `x-default` is missing. Add it to match the HTML hreflang.
- `lastModified` is `new Date()` at build time for every URL. This is a weak signal, not a correctness bug. Do not treat it as a ranking factor.
- Verify a live sample of sitemap URLs returns 200, self-canonical and no noindex after deploy.

## 7. Hreflang

### Current behavior

- `alternatesFor()` emits `canonical` + `languages` in one object, so a page cannot accidentally drop the cluster.
- Static and combination routes include all 24 locales + `x-default` pointing at the English URL.
- Article routes include only locales with real translated prose + `x-default`.
- `zh-CN` maps to `hreflang="zh-Hans"`; the URL stays `/zh-CN/...` and `<html lang="zh-CN">`.
- `next-intl`’s automatic `Link:` alternates are disabled, so the HTML tags are the only hreflang source.

### Issues

1. Sitemap alternates omit `x-default`.
2. The five utility routes inherit the home hreflang cluster and canonical. Fix with self-canonical and no language cluster.
3. The three pillar duplicates create two hreflang clusters for the same article body. Consolidate the `/learn/...` cluster to the top-level URL.
4. Untranslated article URLs are self-canonical and noindex. This is not a canonical/hreflang conflict for indexing because the page is explicitly excluded; it is a deliberate “reachable but excluded” state. Keep it until translations exist.

### Verification to add

`tests/unit/hreflang.test.ts`:

- Canonical is self for every static path/locale.
- All 24 language URLs plus `x-default` are present for static paths.
- Every URL in a cluster returns the same cluster (reciprocity).
- Article clusters include only translated locales + `x-default`.
- Pillar article canonicals point at the top-level path.

## 8. Pillar duplicate consolidation (approved)

The same article body is rendered at:

- `/kakuro-combinations` and `/learn/kakuro-combinations`
- `/how-to-solve-kakuro` and `/learn/how-to-solve-kakuro`
- `/kakuro-techniques` and `/learn/kakuro-techniques`

Approved fix: use the top-level URL as the canonical for both. Do not remove or 301 the `/learn/...` URLs.

Code changes:

- Add a `canonicalArticlePath` map.
- `articleMetadata()` uses the top-level path for canonical and hreflang on those three slugs.
- Sitemap skips those three slugs in the article loop (the top-level paths are already in `STATIC_PATHS`).
- IndexNow skips those three slugs.
- `/learn` index links those three entries to the top-level paths.
- `ArticleView`/`ArticleFooter` related links resolve those slugs to the top-level path.

Add a unit test for the canonical override and the sitemap exclusion.

## 9. Priority URLs for manual “Request indexing”

These are the 10 URLs to submit first. They mix the pages with real demand, the most important hubs and the localized pages with impressions.

1. `https://www.kakurosolver.com/`
2. `https://www.kakurosolver.com/kakuro-combinations`
3. `https://www.kakurosolver.com/learn/three-cell-combinations`
4. `https://www.kakurosolver.com/learn/four-cell-combinations`
5. `https://www.kakurosolver.com/learn/two-cell-combinations`
6. `https://www.kakurosolver.com/kakuro-combinations/3/8`
7. `https://www.kakurosolver.com/learn/kakuro-vs-sudoku`
8. `https://www.kakurosolver.com/learn/kakuro-beginner-mistakes`
9. `https://www.kakurosolver.com/ja`
10. `https://www.kakurosolver.com/pt/kakuro-techniques`

Next candidate: `https://www.kakurosolver.com/nl` (4 impressions, 0 clicks, position 7.75).

## 10. Technical checks

### robots.txt

- Generated by `src/app/robots.ts`.
- Allows `/`, disallows `/api/`, `/auth/`, `/stats`, `/login`, `/signup`, `/admin`, `/puzzle/` and their locale-prefixed variants.
- References `${siteUrl()}/sitemap.xml`.
- Does not block `/_next/`, `/og`, CSS, JS or public pages.
- `/api/` and `/auth/` do not exist on this origin; harmless.
- No change is required except a unit test pinning the sitemap reference and private-route rules.

### IndexNow and sitemap ping

- `scripts/indexnow.mjs` already submits the indexable URL set, excludes private/noindex URLs and validates the host.
- It is run manually with `npm run indexnow`.
- Google’s sitemap ping endpoint was retired; do not add it.
- Add a post-deploy script that checks the canonical host, key redirects and a sitemap sample, then tells the operator to run IndexNow.
- Bing sitemap submission is a manual Bing Webmaster Tools step. IndexNow covers Bing/Yandex/Seznam/Naver.

### Core Web Vitals

**Measured locally against the final production build**, mobile emulation, 2026-12-07, using Lighthouse with the Playwright Chromium. This is **lab data**, not field data:

| Metric | Homepage |
|---|---:|
| Performance score | 71 |
| FCP | 1.0 s |
| LCP | 1.0 s |
| CLS | 0 |
| TBT | 2,390 ms |
| Speed Index | 3.0 s |

- LCP and CLS are good in this lab run.
- TBT is high (2,390 ms). The likely cost is the client-side app bundle (Convex client plus solver), not images; the homepage has no images. Reducing it would mean deferring or splitting the Convex/solver client code, which is a larger change than an “easy win” and was not attempted.
- **Field data was not available:** PageSpeed Insights returned HTTP 429 (daily quota exhausted, limit 0), so CrUX LCP/CLS/INP could not be read. INP is field-only and is not reported from Lighthouse.
- Re-run with a PSI API key for `/`, `/kakuro-combinations`, `/learn/three-cell-combinations` and `/ja` before making field-data claims.

## 11. Manual actions

1. **Highest priority:** In Vercel → Project → Settings → Environment Variables, set `NEXT_PUBLIC_SITE_URL=https://www.kakurosolver.com` for Production and redeploy. The live sitemap currently emits apex URLs and apex canonicals, all of which redirect to www. The code now normalises the known apex/http hosts to www, but the environment variable should match the canonical host.
2. In Vercel/DNS, make `http://kakurosolver.com/*` go directly to `https://www.kakurosolver.com/*` in one hop, and make the apex/http→https redirects permanent. The live behavior is currently two 308 hops for http apex.
3. Decide whether 308 is acceptable for apex→www. It is permanent, but the task asked for 301. Code cannot change Vercel’s host redirect status.
4. In Search Console, request indexing for the 10 URLs in `seo/priority-urls.txt`.
5. Submit `https://www.kakurosolver.com/sitemap.xml` in Bing Webmaster Tools.
6. After deploy, run `npm run indexnow` once the redirects/canonicals are verified.
7. If a URL-level Coverage export is available, supply it so the 904/608/1,070 attribution can be replaced with exact counts.
8. After 14 days, provide the Search Console Links report for backlink verification.

## 12. What could not be verified

- The exact URLs behind the 904 noindex, 608 redirect and 1,070 crawled-not-indexed counts. The Coverage export is aggregate-only.
- Whether the 371 unexplained noindex pages are puzzle URLs, historical URLs or locale aliases.
- Whether all 1,070 crawled-not-indexed pages are combination-sum pages. The template is the largest and most likely source, but the export does not prove it.
- The full set of redirecting URLs. The performance export shows examples; it is a top-pages list, not the complete redirect inventory.
- Actual Core Web Vitals numbers until PSI/Lighthouse is run.
- Any ranking or indexing outcome from these changes. Four days and 178–183 impressions are too small a sample for conclusions.
