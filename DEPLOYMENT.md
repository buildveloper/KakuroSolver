# Deploying kakurosolver.com

What is already done, and the exact remaining steps.

## Already configured

**Convex production deployment** — `elegant-aardvark-664`

- Functions deployed (`npx convex deploy`)
- `JWT_PRIVATE_KEY` and `JWKS` set, so Convex Auth can sign sessions
- `convex/auth.config.ts` added so the deployment trusts its own tokens
- 29 daily puzzles pre-generated (the cron tops this up nightly)
- Verified end to end: signup → recovery code → stats page → solve → stats updated

**Paddle** — removed. The site has no paid tier and no merchant account; every
table (`subscriptions`, `entitlements`, `billingEvents`), the webhook route and
the client SDK are deleted, and `/pricing` and `/refunds` 301 to `/` and
`/terms`. Leaving the Paddle account open costs nothing but should be archived.

## Remaining steps

### 1. Add the one secret this needs

```bash
npx convex env set --prod GROQ_API_KEY <your-groq-key>
```

`GROQ_API_KEY` powers photo import, the only feature that costs money per use.
Without it, photo import returns "not configured" and every other feature works.

### 2. Set the advertising and locale variables

On the host (Vercel → Settings → Environment Variables), not Convex:

```bash
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
ADSENSE_PUB_ID=pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_ADSENSE_SLOT_SOLVER=0000000000
NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE=0000000000
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=0000000000
NEXT_PUBLIC_SPONSOR_URL=                 # optional; /sponsor falls back to mailto
GEO_LOCALE_REDIRECT=on
NEXT_PUBLIC_GEO_LOCALE=on
```

`ADSENSE_PUB_ID` is what `/ads.txt` serves. Until it is set that route returns
404, which is what AdSense expects for an unverified site.

### 3. Deploy the Next.js app

Any Next.js host works; Vercel is the least work.

Build command: `npm run build`
Install command: `npm install`

Environment variables to set:

```
NEXT_PUBLIC_SITE_URL=https://www.kakurosolver.com
NEXT_PUBLIC_CONVEX_URL=https://elegant-aardvark-664.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://elegant-aardvark-664.convex.site
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
ADSENSE_PUB_ID=pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_ADSENSE_SLOT_SOLVER=0000000000
NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE=0000000000
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=0000000000
NEXT_PUBLIC_SPONSOR_URL=
GEO_LOCALE_REDIRECT=on
NEXT_PUBLIC_GEO_LOCALE=on
```

### 4. Point the domain at the host

Add `kakurosolver.com` in the host's domain settings, then update
`NEXT_PUBLIC_SITE_URL` to the final HTTPS origin and redeploy so canonical URLs
and the sitemap are correct. Use the `www` origin: the sitemap, every canonical
and the IndexNow payload are built from it.

### 5. Check the free-tier path end to end

There is no purchase to test. Instead:

1. Open `/` and solve a 21 × 21 grid: **every** step is listed, and selecting a
   long run in the combination panel shows all 2–9 cell combinations.
2. Signed out, open **Import from photo** — it asks you to sign in rather than
   reporting a quota error.
3. Signed in, import the same photo twice: the second result is served from
   `aiCache` and the daily remaining counter does not drop.
4. `curl -I https://www.kakurosolver.com/pricing` → 301 to `/`.
5. From an EU/UK VPN, the consent banner shows and no ad script loads until you
   accept.

## Known gaps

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
The corpus currently stands at 240/720 (de, es, fr, it, ja, nl, pt complete;
zh-CN and ko partial). An article that is not translated yet renders in English
and is marked `noindex`, so partial coverage is safe to deploy — but geo
redirects now send visitors in the other 16 locales to a localized interface
around English article bodies, which is a bigger contrast than before.

**UI translation coverage** — 100% of the 506 message keys are translated into
all 24 locales (`npm run i18n:check` enforces it). Regenerate after editing
`messages/en/common.json` with `npm run i18n:build`, which only pays for changed
strings. Then run `node --experimental-strip-types scripts/i18n/prune.ts` to drop
keys English no longer has — the coverage test fails on extra keys too.

**Article paywall copy** — `content/articles/bodies/supporting-b.ts` still says
"the full step log and grids above 9×9 are part of a paid tier" and "free
accounts can save three puzzles". Edit those paragraphs, then:

```bash
npm run i18n:dump-articles
npm run i18n:articles -- --provider deepseek
```

Without that, 8 locale files keep rendering stale English paywall copy.

**OCR accuracy** — untested on real photographed puzzles. The mandatory
correction step contains the risk.

**Practice bank** — `convex/crons.ts` tops the practice puzzle bank up hourly.
The first hour after deploy may show "Preparing puzzles" for some difficulty;
`npx convex run --prod practice:generateBank` seeds it immediately.

**Ads** — `NEXT_PUBLIC_ADSENSE_CLIENT` unset means no ad script, no `<ins>` slot
and no consent banner render at all. Ads stay off until AdSense approves the site.

## Routine maintenance

- Daily puzzles top up automatically at 00:05 UTC via `convex/crons.ts`
- Practice puzzles top up hourly
- To top up manually: `npx convex run --prod pregenerate:generateUpcoming`
- To redeploy functions after a change: `npx convex deploy`
- Regenerate the homepage grid if needed:
  `REGENERATE_GRID=1 npx vitest run tests/unit/regenerate-default.test.ts`
