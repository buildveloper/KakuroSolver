# Deploying kakurosolver.com

What is already done, and the exact remaining steps.

## Already configured

**Convex production deployment** — `elegant-aardvark-664`

- Functions deployed (`npx convex deploy`)
- `JWT_PRIVATE_KEY` and `JWKS` set, so Convex Auth can sign sessions
- `convex/auth.config.ts` added so the deployment trusts its own tokens
- 29 daily puzzles pre-generated (the cron tops this up nightly)
- Verified end to end: signup → recovery code → stats page → solve → stats updated

**Paddle sandbox** — product and prices created

| Item | ID |
|---|---|
| Product | `pro_01m8nwwrzxjmdq4vnvr5z7xdcr` |
| Monthly $4.99 | `pri_01m8nwx7swny2kb56bh7ft0tzg` |
| Yearly $39.00 | `pri_01m8nwx7yqr5883n19epcdycqt` |
| Webhook destination | `ntfset_01m8nx1dt7sp21nzwjb10nwgtj` |

The webhook points at `https://elegant-aardvark-664.convex.site/paddle/webhook`
and its signing secret is already set in the Convex production environment.

## Remaining steps

### 1. Add the two secrets I could not retrieve

```bash
npx convex env set --prod GROQ_API_KEY <your-groq-key>
npx convex env set --prod PADDLE_API_KEY <your-paddle-api-key>
```

`GROQ_API_KEY` enables photo OCR and AI step explanations. Without it, those two
features return "not configured" and everything else works.

`PADDLE_API_KEY` is only needed for the "Manage subscription" button.

### 2. Get the Paddle client-side token

Paddle dashboard → Developer tools → Authentication → create a client-side token
(`test_...` for sandbox). You will paste it into the host's env as
`NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`.

### 3. Deploy the Next.js app

Any Next.js host works; Vercel is the least work.

Build command: `npm run build`
Install command: `npm install`

Environment variables to set:

```
NEXT_PUBLIC_SITE_URL=https://kakurosolver.com
NEXT_PUBLIC_CONVEX_URL=https://elegant-aardvark-664.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://elegant-aardvark-664.convex.site
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=test_...
NEXT_PUBLIC_PADDLE_ENV=sandbox
NEXT_PUBLIC_PADDLE_PRICE_MONTHLY=pri_01m8nwx7swny2kb56bh7ft0tzg
NEXT_PUBLIC_PADDLE_PRICE_YEARLY=pri_01m8nwx7yqr5883n19epcdycqt
NEXT_PUBLIC_ADS_ENABLED=false
```

### 4. Point the domain at the host

Add `kakurosolver.com` in the host's domain settings, then update
`NEXT_PUBLIC_SITE_URL` to the final HTTPS origin and redeploy so canonical URLs
and the sitemap are correct.

### 5. Test a real sandbox purchase

1. Sign up for an account on the live site
2. Go to `/pricing`, pick a plan, pay with `4242 4242 4242 4242`, any future expiry, CVC `100`
3. Within a few seconds your account should be premium: the ads disappear and the
   step log stops truncating at five steps
4. Check the Convex dashboard → `subscriptions` and `entitlements`

If premium does not activate, the webhook signature or URL is wrong — check
Paddle → Events → Notifications → your destination → delivery logs.

### 6. Before taking real money

- Replace the sandbox keys with live keys and set `PADDLE_ENV=production`
- Re-register the webhook destination against the live account
- Confirm the customer portal endpoint works (see Known gaps)

## Known gaps

**Customer portal** — `billing.createPortalSession` calls
`POST /customers/{id}/portal-sessions`. That endpoint's response shape was never
verified against the sandbox, so the "Manage subscription" button may fail. Test
it once you have `PADDLE_API_KEY` set.

**Article translations** — all 30 articles are translated into every locale by
`npm run i18n:articles`, which writes `content/articles/i18n/<locale>.json`
against a content-hash cache. Re-run it after editing English article source;
only changed paragraphs are re-requested. An article with any untranslated
paragraph is never written, so a locale never serves partial English labelled
as a translation. Check progress with `npm run i18n:article-status`.

Two providers, both OpenAI-compatible:

| Command | Rate limit | Cost |
|---|---|---|
| `npm run i18n:articles` (Groq, default) | 8,000 tokens/min — roughly 16h for the corpus | free |
| `npm run i18n:articles -- --provider deepseek` | far higher | ~$0.40 per locale |

DeepSeek is the one to use for a full run; a corpus costs about $2.50 in total.
The corpus currently stands at 194/720 (Spanish, French and German complete).
An article that is not translated yet renders in English and is marked `noindex`,
so partial coverage is safe to deploy.

**UI translation coverage** — 100% of the 506 message keys are translated into
all 24 locales (`npm run i18n:check` enforces it). Regenerate after editing
`messages/en/common.json` with `npm run i18n:build`, which only pays for changed
strings. A native-speaker review is still worthwhile for the legal pages.

**Affiliate links** — `content/affiliates.ts` ships placeholders marked
`// TODO` and links to `#replace-with-affiliate-link`. Replace before enabling.

**OCR accuracy** — untested on real photographed puzzles. The mandatory
correction step contains the risk.

**Ads** — `NEXT_PUBLIC_ADS_ENABLED` defaults to off pending AdSense approval.

## Routine maintenance

- Daily puzzles top up automatically at 00:05 UTC via `convex/crons.ts`
- To top up manually: `npx convex run --prod pregenerate:generateUpcoming`
- To redeploy functions after a change: `npx convex deploy`
- Regenerate the homepage grid if needed:
  `REGENERATE_GRID=1 npx vitest run tests/unit/regenerate-default.test.ts`
