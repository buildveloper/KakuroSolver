# Going live checklist

Current state: the site is fully free. There is no paid tier, no checkout, and no
merchant account — the Search Console Merchant-listings report was caused by a
`Product` schema on `/pricing`, and that page no longer exists. Revenue is
advertising plus optional sponsorship, and nothing else.

---

## 1. Deploy this commit

Pushed to `main`. Vercel picks it up, or redeploy manually (Deployments →
Redeploy).

The Convex schema dropped `subscriptions`, `entitlements` and `billingEvents`.
Convex refuses to delete a table that still holds documents, so if the production
deployment still has rows in any of them the schema push fails. Check first:

```bash
npx convex data subscriptions --prod
npx convex data entitlements --prod
npx convex data billingEvents --prod
```

If any returns documents, clear them before deploying the new schema (see
`convex/migrations.ts` in the plan history), then deploy.

## 2. Confirm nothing is for sale, on the live build

The repo is not the build Vercel serves:

```bash
curl -s https://www.kakurosolver.com/ | grep -ci "for sale"                    # 0
curl -s https://www.kakurosolver.com/ | grep -ci "premium"                    # 0
curl -s -o /dev/null -w "%{http_code}\n" https://www.kakurosolver.com/pricing # 301
curl -s -o /dev/null -w "%{http_code}\n" https://www.kakurosolver.com/ja/pricing # 301
curl -s https://www.kakurosolver.com/ads.txt                                  # 404 until step 3
```

## 3. Google AdSense

1. Apply at <https://adsense.google.com>. The site must already serve real
   content and a privacy policy that mentions advertising — both are in place.
2. Add the site, then set these on Vercel:

   ```bash
   NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
   ADSENSE_PUB_ID=pub-XXXXXXXXXXXXXXXX
   NEXT_PUBLIC_ADSENSE_SLOT_SOLVER=0000000000
   NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE=0000000000
   NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=0000000000
   ```

3. Redeploy and confirm `https://www.kakurosolver.com/ads.txt` returns:

   ```
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```

4. In a private window from an EU/UK VPN, the consent banner appears and **no**
   request to `pagead2.googlesyndication.com` is made until you accept. Decline,
   reload, and confirm the site is fully usable with no ad requests at all.

Ad slots reserve their height (`min-h-[90px]` / `250px`) so approving the account
and switching ads on does not shift the layout.

## 4. Sponsorship

Set one of these, or leave it unset — the `/sponsor` page falls back to a mailto
link either way:

```bash
NEXT_PUBLIC_SPONSOR_URL=https://github.com/sponsors/<handle>
```

## 5. Geo language detection

`src/proxy.ts` reads `x-vercel-ip-country`, which only exists on Vercel. Nothing
to configure, but check it in production:

```bash
curl -sI https://www.kakurosolver.com/ | grep -i location   # from a JP VPN: /ja
```

Set `GEO_LOCALE_REDIRECT=off` to disable it, and `NEXT_PUBLIC_GEO_LOCALE=on` once
the country header is confirmed working — that suppresses the browser-language
banner, which would otherwise fight the geo choice. Locally, use
`http://localhost:3000/?__geo=JP` to exercise the same path.

Bots are never redirected: Googlebot resolves from US IPs, so redirecting it
would hide every translated page from the index.

## 6. Remove the Paddle secrets

On Vercel, delete every `PADDLE_*` and `NEXT_PUBLIC_PADDLE_*` variable. In Convex:

```bash
npx convex env remove --prod PADDLE_API_KEY
npx convex env remove --prod PADDLE_WEBHOOK_SECRET
npx convex env remove --prod PADDLE_PRICE_MONTHLY
npx convex env remove --prod PADDLE_PRICE_YEARLY
```

Then archive the Paddle account and remove the webhook destination there.

`GROQ_API_KEY` stays — it powers photo import, the one metered feature:

```bash
npx convex env set --prod GROQ_API_KEY <key>
```

## 7. Search Console: validate both structured-data fixes

The Merchant listings and Product snippets reports were caused by a single
`Product` entity with two paid `Offer`s on `/pricing`. That page is gone, so:

1. Search Console → **Merchant listings** → *Validate fix*
2. Search Console → **Product snippets** → *Validate fix*

Both should clear on the next crawl. Confirm the new markup first:

- Rich Results Test on `https://www.kakurosolver.com/` → `SoftwareApplication`
  with `price: 0`, `Organization`, `FAQPage`; **no** `Product`, **no**
  `AggregateRating`.
- Rich Results Test on a `/kakuro-combinations/4/10` page → `WebPage` +
  `BreadcrumbList`.
- An article page → `Article` with an `image` that resolves to `/og` (a 200).

The homepage previously carried a fabricated `aggregateRating` (4.8 from 127
reviews) with no review corpus behind it. It is deleted rather than replaced:
unsourced self-serving ratings are a policy violation, and inventing reviews
would be a worse problem than the original warning.

## 8. Search indexing

**Canonical host is `www`.** `NEXT_PUBLIC_SITE_URL=https://www.kakurosolver.com`
on Vercel, with the apex 301-ing to it. The sitemap, every canonical and the
IndexNow payload are built from that variable, so a mismatch makes Search Console
reject the sitemap as cross-property.

The sitemap now carries ~1,224 URLs: 13 static paths + 8 combination-length
pages + 30 articles, × 24 locales. The per-sum combination pages
(`/kakuro-combinations/4/10`) are deliberately **not** in the sitemap — roughly
250 more paths × 24 locales would consume most of the 50k budget for a cluster
Google already reaches through internal links from the length pages.

**IndexNow** (Bing, Yandex, Seznam, Naver — not Google):

```bash
npm run indexnow -- --dry-run
npm run indexnow
```

**Google Search Console**: Domain property for `kakurosolver.com`, verified by
DNS TXT, then submit `https://www.kakurosolver.com/sitemap.xml`.

**Bing Webmaster Tools**: import from Search Console, submit the same sitemap.

---

## What now limits the site

Only photo import, and only because each call costs money:

| Limit | Value | Where |
|---|---|---|
| Per account, per day | 15 imports | `LIMITS.day` in `convex/ai.ts` |
| Per account, per month | 100 imports | `LIMITS.month` |
| Per account, per minute | 3 imports | `LIMITS.perMinute` |
| Deployment-wide, per day | 1,500 imports | `GLOBAL_DAILY_CAP` |

The solver, every step of an explanation, all grid sizes to 21 × 21, the
combination tables and unlimited practice have no cap at all. Saves are capped at
100 per account as a storage guard, not a plan.

Photo import requires sign-in. The old `guest:<token>` identity is gone because a
caller could mint tokens freely and it would have been an open tap on the Groq
bill.

Re-uploading an identical photo after a bad transcription is served from
`aiCache` and does not consume quota.

---

## Reading feedback

The footer has a **Give feedback** button on every page. Submissions land in the
`siteFeedback` table with the kind, message, the page, the locale, and an
optional reply address.

```bash
npx convex data siteFeedback --prod
```

Rate limits: 5 per hour per signed-in account, 20 per minute site-wide. Guests can
submit without an account, deliberately.

---

## Still outstanding

| Item | Impact | Fix |
|---|---|---|
| Convex schema migration | Deploy fails if billing tables still hold rows | Step 1 |
| AdSense approval | No ad revenue until approved | Step 3 |
| Practice bank warm-up | `/practice` shows "preparing" for the first hour | Cron fills it hourly; `npx convex run practice:generateBank --prod` to seed |
| Article translations | 8 of 24 locales complete; geo redirects into the other 16 show English article bodies (already `noindex`) | `npm run i18n:dump-articles && npm run i18n:articles -- --provider deepseek` |
| Article paywall copy | `supporting-b.ts` still says the step log is a paid tier | Edit, then re-run the two commands above |
| OCR accuracy | The correction UI is the safety net | Try real photos |
| No password reset | Users rely on the recovery code | Needs email infrastructure |
