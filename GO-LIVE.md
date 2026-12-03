# Going live checklist

Current state: the site builds, the domain points at Vercel, Convex production is
deployed, and Paddle is live — but the domain is unapproved and was rejected once
as "not a digital product or service".

---

## 1. Deploy this commit

Already pushed to `main`. Vercel will either pick it up or needs a manual
Redeploy (Deployments → Redeploy).

## 2. Verify the fixes Paddle flagged are actually live

Two rejections, same wording. The second arrived after the for-sale banner was
already removed, so the cause was physical book listings: affiliate product cards
on every article page, a "Tools & books" category, and a book buying guide.

Both are now off. **Confirm the deployed build has them, not just the repo** — the
second rejection happened because Paddle reviewed the previous build:

```bash
curl -s https://www.kakurosolver.com/learn | grep -c "Tools & books"   # must be 0
curl -s https://www.kakurosolver.com/ | grep -ci "for sale"            # must be 0
```

Then load one article in a private window and check there are no product cards
under **Go Premium**.

`PADDLE-REVIEW.md` has the full diagnosis and a suggested resubmission note.

## 3. Resubmit the domain with Paddle

Use the link in their email. Include a plain statement of what you sell:

> KakuroSolver is a web-based Kakuro puzzle solver. The paid product is a digital
> subscription ($4.99/month or $39/year) that unlocks unlimited step-by-step
> explanations, larger grids, unlimited saved puzzles and removes advertising.
> There are no physical products: no books, no shipping, and no services
> performed for the buyer. The domain is not for sale.

If rejected again, ask them to name the specific flagged feature rather than
resubmitting unchanged.

## 4. Approve the domain in Paddle

Paddle → Checkout → Checkout configuration → **Default payment link** →
`https://kakurosolver.com`.

**Live checkout silently refuses unapproved domains.** If a customer clicks "Go
Premium" and nothing opens, this is why. Do not test a real purchase before this
is done.

## 5. Set environment variables in Convex production

```bash
npx convex env set --prod PADDLE_API_KEY <key>
npx convex env set --prod PADDLE_WEBHOOK_SECRET <secret>
npx convex env set --prod GROQ_API_KEY <key>
```

`GROQ_API_KEY` enables photo import and AI hints. Without it those features
report "not configured"; everything else works.

Only the **customer portal** needs `PADDLE_API_KEY`. Checkout and webhooks do not.

## 6. Test one real purchase

1. Sign up at `https://www.kakurosolver.com`
2. `/pricing` → Monthly ($4.99) → pay in the Paddle overlay
3. Within seconds the button should flip from **Go Premium** to **Manage
   subscription**, and the step log should stop truncating at five steps
4. Convex dashboard → Data → `subscriptions`: your row reads `status: active`,
   `plan: monthly`
5. Refund it in Paddle; the row should move to canceled and premium revert

If premium does not activate, open Paddle → Events → Notifications →
`KakuroSolver live webhook` → delivery log and look for a non-200.

This is the only thing that exercises the webhook path end to end.

## 7. When you revoke the Paddle key

The customer portal stops working until you set a replacement:

```bash
npx convex env set --prod PADDLE_API_KEY <new key>
```

## 8. Ads (optional, later)

Once AdSense approves the site, set `NEXT_PUBLIC_ADS_ENABLED=true` on Vercel and
redeploy. Slots already reserve their height, so nothing shifts.

## 9. Search indexing

**Canonical host is `www`.** Set `NEXT_PUBLIC_SITE_URL=https://www.kakurosolver.com`
on Vercel and make `www` the primary domain, with the apex 301-ing to it. The
sitemap and every canonical are built from that variable, so a mismatch makes
Search Console reject the sitemap as cross-property.

**IndexNow** (Bing, Yandex, Seznam, Naver — not Google):

```bash
npm run indexnow -- --dry-run   # 1,008 URLs, verifies host and key file
npm run indexnow                # submit
```

The key file lives at `public/bfe740d0826948ae85ce67d8fce55c72.txt` and must
stay reachable at the site root. Run the submission after each content deploy.

**Google Search Console**: add a **Domain** property for `kakurosolver.com`
(covers www and apex), verify by DNS TXT record, then submit
`https://www.kakurosolver.com/sitemap.xml` under Sitemaps.

**Bing Webmaster Tools**: add the site, use *Import from Google Search Console*
so verification carries over, then submit the same sitemap. IndexNow URLs appear
under IndexNow → URL submission log.

---

## Reading feedback

The footer has a **Give feedback** button on every page. Submissions land in the
`siteFeedback` table with the kind, message, the page they were on, the locale,
and an optional reply address.

```bash
npx convex data siteFeedback --prod
```

Rate limits: 5 per hour per signed-in account, 20 per minute site-wide. Guests can
submit without an account, which is deliberate — most first impressions come from
people who have not signed up yet.

---

## Still outstanding

| Item | Impact | Fix |
|---|---|---|
| Paddle domain approval | Checkout does nothing on live domain | Step 4 above |
| Customer portal untested | "Manage subscription" may fail | Test during step 6 |
| OCR accuracy untested | Correction UI is the safety net | Try real photos |
| Article translations | Per-locale JSON, content-hash cached; run `npm run i18n:articles` | Finish the corpus, then re-run IndexNow |
| UI translations | 100% of 506 keys across 24 locales | Native-speaker review of legal text |
| Affiliate links placeholders | No affiliate revenue | Replace in `content/affiliates.ts` |
| No password reset | Users rely on the recovery code | Needs email infrastructure |
