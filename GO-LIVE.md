# Going live checklist

Everything on the Paddle and Convex side is done. What remains is Vercel and DNS.

---

## Already done (no action needed)

**Paddle live catalog** — created in your production Paddle account

| Item | ID |
|---|---|
| Product | `pro_01m8seah9qcf7n9jxt7n1xt4jj` |
| Monthly $4.99 | `pri_01m8seaj36rmc6095m04mn6kbn` |
| Yearly $39.00 | `pri_01m8seajmj7mp6245hd1gerp5b` |
| Client token | `live_57b75c88d5b89ec4037d346f314` |
| Webhook | `ntfset_01m8sebesxtfjvwrwc579vfq3q` |

**Convex production** (`elegant-aardvark-664`) — deployed with all env vars set:
`PADDLE_ENV=production`, both live price IDs, the live API key, the live webhook
secret, plus `JWT_PRIVATE_KEY` and `JWKS` for auth.

**Verified working:** signup, recovery code, stats, solve recording, daily puzzle,
leaderboard, pricing page, checkout payload (live price ID + authUserId), webhook
signature verification (200 valid / 408 stale / 401 tampered).

---

## Step 1 — Vercel environment variables

Vercel → your project → Settings → Environment Variables. Add all eight, scope
Production (and Preview if you want previews to work):

```
NEXT_PUBLIC_SITE_URL=https://kakurosolver.com
NEXT_PUBLIC_CONVEX_URL=https://elegant-aardvark-664.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://elegant-aardvark-664.convex.site
NEXT_PUBLIC_PADDLE_ENV=production
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=live_57b75c88d5b89ec4037d346f314
NEXT_PUBLIC_PADDLE_PRICE_MONTHLY=pri_01m8seaj36rmc6095m04mn6kbn
NEXT_PUBLIC_PADDLE_PRICE_YEARLY=pri_01m8seajmj7mp6245hd1gerp5b
NEXT_PUBLIC_ADS_ENABLED=false
```

Do **not** add `JWT_PRIVATE_KEY`, `JWKS`, `PADDLE_API_KEY` or
`PADDLE_WEBHOOK_SECRET` to Vercel. Those are server secrets and already live in
Convex; putting them in Vercel only widens the blast radius.

---

## Step 2 — Deploy

Import the GitHub repo (`buildveloper/KakuroSolver`) into Vercel if you have not
already. Framework preset: Next.js. Build and install commands are the defaults.

If your project still points at the sandbox deployment from an earlier attempt,
confirm `NEXT_PUBLIC_CONVEX_URL` is the `elegant-aardvark-664` one above.

---

## Step 3 — Domain

1. Vercel → Settings → Domains → add `kakurosolver.com` and `www.kakurosolver.com`
2. Point your DNS at Vercel (A record to `76.76.21.21`, or CNAME for `www`)
3. In Vercel, redirect `www` to the apex (or pick one and stay consistent)
4. Redeploy once the domain is verified, so canonicals and the sitemap use the
   real HTTPS origin

Verify after DNS settles: `https://kakurosolver.com/sitemap.xml` should list
`https://kakurosolver.com/...` URLs, not `localhost` or a Vercel preview host.

---

## Step 4 — Approve the domain in Paddle (required)

Paddle → Checkout → Checkout configuration → **Default payment link**

Set it to `https://kakurosolver.com`, then submit the domain for approval.

**Live checkout will not open on a domain Paddle has not approved.** This is the
one step that will silently break a real purchase if skipped.

---

## Step 5 — Test one real purchase

Use a real card for the smallest amount, then refund it from the Paddle dashboard.

1. Sign up on the live site
2. Go to `/pricing`, choose Monthly ($4.99)
3. Pay in the Paddle overlay
4. Within a few seconds the page should show **Manage subscription** instead of
   **Go premium**, and the step log should stop truncating at five steps
5. Check Convex → Data → `subscriptions`: your row should read `status: active`,
   `plan: monthly`
6. Issue a refund in Paddle; the subscription should move to canceled and premium
   should revert

If premium does not activate, open Paddle → Events → Notifications →
`KakuroSolver live webhook` → delivery log and look for a non-200 response.

---

## Step 6 — Turn on ads (optional, later)

Once AdSense approves the site, set `NEXT_PUBLIC_ADS_ENABLED=true` in Vercel and
redeploy. Ad slots are already reserved with fixed heights, so enabling them will
not shift layout.

---

## Known gaps, in priority order

1. **Groq key not set** — photo OCR and AI step explanations return "not
   configured". Everything else works. Set it with:
   `npx convex env set --prod GROQ_API_KEY <key>`
2. **Customer portal unverified** — the "Manage subscription" button calls
   `POST /customers/{id}/portal-sessions`. The shape of that response was never
   confirmed against a real subscription. Test it during step 5 and tell me if it
   fails.
3. **Articles are English only** — the 30 articles exist in English. Routing and
   UI strings are ready for 21 locales.
4. **UI translations are 28–48% per locale** — English fallback covers the rest.
5. **Affiliate links are placeholders** — `content/affiliates.ts` points at
   `#replace-with-affiliate-link`.
6. **OCR accuracy untested** on real photographs.

## Rotate the API key

You said you would revoke the Paddle key after this. Once you do, the customer
portal stops working until you issue a replacement:

```
npx convex env set --prod PADDLE_API_KEY <new key>
```

Checkout and webhooks do not need it — only the portal does.
