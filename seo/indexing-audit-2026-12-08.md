# Indexing audit — repeatable prompt

There was no stored indexing-audit prompt in this repository. This file is that
prompt, reconstructed from the methodology in `seo/indexing-report.md` so it can
be re-run rather than re-invented.

Run it after any deploy that touches routing, canonical tags, the sitemap or
`NEXT_PUBLIC_SITE_URL`.

---

## Prompt

> Audit the indexability of kakurosolver.com. Do not change any indexed URL
> without approval.
>
> 1. **Host canonicalisation.** Confirm `https://www.kakurosolver.com/` returns
>    200 and that `https://kakurosolver.com/` and `http://kakurosolver.com/`
>    both redirect permanently to it. Record the status code and the number of
>    hops. Note that the host issues 308 for its own domain redirect and that
>    application code cannot change that status.
> 2. **Sitemap integrity.** Fetch `/sitemap.xml`. Report the URL count, the
>    number of distinct hosts (must be one), and whether every URL is on the
>    canonical https+www host. Sample the first ten URLs and verify each returns
>    200, is self-canonical, and carries no `noindex`.
> 3. **Redirect inventory.** Enumerate every rule in `src/proxy.ts` and
>    `next.config.ts`. Report status codes and targets. Flag anything temporary
>    (307) that should be permanent.
> 4. **Noindex attribution.** Count the routes that emit `noindex` by template:
>    untranslated article pages, utility pages, and anything else. State which
>    are intended.
> 5. **Hreflang.** For one static path and one article, confirm the canonical is
>    self-referencing, that every locale in the cluster is present, and that
>    `x-default` points at the English URL.
> 6. **Guard tests.** Run the unit suite and report any failure in the SEO
>    guard files.
> 7. **Report honestly.** Anything that cannot be measured from this repository
>    must be labelled unverified. Do not present a carried-forward Search
>    Console number as a current measurement.

---

## Result of the 2026-12-08 run

Run against a local production build (`next build` + `next start` on :3111).

| Step | Result |
|---|---|
| 1. Host | apex → `https://www...` returns **301**, single hop, via `next.config.ts` |
| 2. Sitemap | **757 URLs, one host, 0 off-host** |
| 2. Sample | pages return 200, self-canonical, no `noindex` |
| 3. Redirects | `/pricing`, `/refunds`, `/en`, apex host → 301 (see `src/proxy.ts`, `next.config.ts`) |
| 4. Noindex | intended: untranslated `/learn/*` locales + 5 utility routes |
| 5. Hreflang | `/learn/kakuro-vs-sudoku`: self-canonical, 10 locales + `x-default` |
| 6. Guard tests | 155 passing |

### Host redirect note

`http://kakurosolver.com/` was reported as **two 308 hops**
(http apex → https apex → www) in `seo/indexing-report.md`. The apex rule added
to `next.config.ts` produces a single **301** when the request reaches the Next
server, which is what the local run shows. In production the host answers
first, and its 308 cannot be changed from application code — so the live
behaviour may still be two hops. **Unverified: not re-measured against
`kakurosolver.com` from this environment.**

#### A redirect loop was written and then removed

An earlier version of `next.config.ts` also carried a rule matching the
`www.kakurosolver.com` host, intended to catch `http://www` → `https://www`.
Measured against a local production build:

```
https://www.kakurosolver.com/ja   ->  308  Location: https://www.kakurosolver.com/ja
```

A **redirect loop on the canonical host itself.** Next's redirect host matcher
ignores the protocol, so the rule also matches an already-correct https request
and sends it to the same URL. The rule is removed; the http→https upgrade for
the canonical host is the host's job. Verified after the fix:

| Request | Result |
|---|---|
| `https://www.kakurosolver.com/ja` | **200** |
| `https://www.kakurosolver.com/learn/kakuro-vs-sudoku` | **200** |
| `http://kakurosolver.com/ja` | **301** → `https://www.kakurosolver.com/ja` |
| `https://kakurosolver.com/ja` | **301** → `https://www.kakurosolver.com/ja` |

`tests/unit/redirects.test.ts` now asserts the self-redirecting rule is absent,
because the failure is invisible until a real https request hits it.

### Search Console figures — carried forward, not re-measured

The Coverage export is aggregate-only (`seo/imports/coverage/Critical issues.csv`)
and carries no URL list, so these cannot be re-measured from here:

| Reason | Pages | Status |
|---|---:|---|
| Excluded by `noindex` | 904 | from the 2026-12-07 export |
| Page with redirect | 608 | from the 2026-12-07 export |
| Crawled — currently not indexed | 1,070 | from the 2026-12-07 export |

**These numbers have not changed and nothing here claims they have.** Closing
them requires a URL-level export, which the aggregate CSV does not contain.

### Still manual

- Set `NEXT_PUBLIC_SITE_URL=https://www.kakurosolver.com` for Production in
  Vercel and redeploy (the code normalises the value, but the variable should
  still match).
- Request indexing for the URLs in `seo/priority-urls.txt`.
- Submit the sitemap in Bing Webmaster Tools.
- Run `npm run indexnow` after the deploy is verified.
