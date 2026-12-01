# Going live: the three remaining steps

The build is fixed. `convex/_generated` was gitignored, so Vercel's fresh clone
had no `api.d.ts` and seven components failed to resolve it. That directory is
now committed (it is generated code, not build output, and Convex's own docs say
to commit it). The failing build was commit `e6a85f6`; the fix is `234bc62`.

Redeploy on Vercel and the build will pass.

---

## Step 3 — Domain (I could not do this one)

The domain does not point at Vercel. `kakurosolver.com` currently resolves to
`52.22.175.219` and serves a **Cloudflare bot challenge from atom.com** — it is
parked at a domain marketplace, not connected to your Vercel project.

DNS lives with whoever controls that Atom.com record, so I cannot change it. Two
ways to finish this:

### Option A — let the script do the Vercel side

Create a Vercel personal access token (Account settings → Tokens), then:

```bash
VERCEL_TOKEN=xxx VERCEL_PROJECT=<your-project-name> node scripts/setup-vercel-domain.mjs
```

It adds the apex and `www` to the project and prints the exact DNS records.

### Option B — do it in the dashboard

1. Vercel → your project → Settings → Domains
2. Add `kakurosolver.com`, then add `www.kakurosolver.com` and set it to
   redirect to the apex
3. Vercel shows the records to create

### Then change the DNS at Atom.com

Replace the parking records with:

```
A      @      76.76.21.21
CNAME  www    cname.vercel-dns.com
```

If Atom.com will not let you edit records, either transfer the domain to a
registrar you control (Cloudflare Registrar, Namecheap, Porkbun) or point the
nameservers at Vercel. Check first whether the domain is actually owned by you
and not still in a marketplace escrow.

### After DNS resolves

Redeploy once so `NEXT_PUBLIC_SITE_URL=https://kakurosolver.com` is baked into
canonical tags and the sitemap, then confirm:

```
https://kakurosolver.com/sitemap.xml   → lists https://kakurosolver.com/... URLs
https://kakurosolver.com/              → the solver
```

---

## Step 4 — Approve the domain in Paddle (required)

Paddle → Checkout → Checkout configuration → **Default payment link**

Set it to `https://kakurosolver.com` and submit for approval.

**This has its own API surface that I could not reach — it is dashboard-only,
and live checkout silently refuses unapproved domains.** If a real customer
clicks "Go premium" and nothing opens, this is why.

---

## Step 5 — Test one real purchase

1. Sign up at `https://kakurosolver.com`
2. `/pricing` → Monthly ($4.99) → pay in the Paddle overlay
3. Within seconds the button should change from **Go premium** to
   **Manage subscription**, and the step log should stop truncating at five steps
4. Convex dashboard → Data → `subscriptions`: your row reads `status: active`,
   `plan: monthly`
5. Refund it in Paddle; the row should move to canceled and premium revert

If premium does not activate, open Paddle → Events → Notifications →
`KakuroSolver live webhook` → delivery log and look for a non-200.

---

## Step 6 — Ads (optional)

Once AdSense approves the site, set `NEXT_PUBLIC_ADS_ENABLED=true` on Vercel and
redeploy. Slots already reserve their height, so nothing will shift.

---

## Still outstanding

| Item | Impact | Fix |
|---|---|---|
| Groq key not set | Photo OCR and AI explanations say "not configured" | `npx convex env set --prod GROQ_API_KEY <key>` |
| Customer portal untested | "Manage subscription" may fail | Test during step 5; tell me if it does |
| Articles English only | 20 locales have UI but no articles | Content work |
| UI translations 28–48% | Remaining strings fall back to English | Native-speaker pass |
| Affiliate links placeholders | No affiliate revenue | Replace in `content/affiliates.ts` |
| OCR accuracy untested | Correction UI is the safety net | Test on real photos |

## When you revoke the Paddle key

The customer portal stops working until you set a replacement:

```bash
npx convex env set --prod PADDLE_API_KEY <new key>
```

Checkout and webhooks do not need it — only the portal does.
