# Paddle domain review: what was rejected and what changed

Two rejections, same wording both times:

> The primary product is not a digital product or service.

The second rejection arrived *after* the for-sale banner was already off the live
site, so the banner was not the whole story. Paddle's email contains the actual
hint, and it is easy to miss:

> If you can remove or disable these specific features on this domain (for
> example, **offering the digital product without the physical component**)

Paddle only supports digital goods. Physical products are explicitly out of scope.
The site was advertising physical puzzle books.

## Cause 1 — the for-sale banner (fixed, first rejection)

Every page, including `/pricing`, carried a bottom bar reading "This platform is
for sale". A reviewer deciding whether the domain sells a digital product saw a
business listing on the checkout page.

**Fixed:** gated behind `NEXT_PUBLIC_FORSALE_BANNER`, off by default. Do not
enable it while Paddle is reviewing — it reads as selling the business.

## Cause 2 — physical book listings (fixed, second rejection)

This is the one that matters now. Three separate things made the site look like
it sells physical books:

1. **Affiliate product cards** rendered on every article page: `Book · A beginner
   Kakuro collection`, `Book · A large-print Kakuro volume`, each with a
   "Some links support this site at no cost to you" disclosure immediately under
   a **Go Premium** button. That is a shop, next to a subscribe button.
2. **A "Tools & books" category** in the article breadcrumbs and on `/learn`.
3. **A full buying guide** as a pillar article: "Best Kakuro Books for Every
   Level", with sections "What to check before buying", "The case for buying
   fewer, better books", "Judging a book in the shop", and a books-and-spirals
   cost discussion.

**Fixed:**

- Affiliate cards are gated behind `NEXT_PUBLIC_AFFILIATES_ENABLED` (off by
  default), and the registry now only permits `app`/`course` kinds — the `book`
  kind was removed from the type, so it cannot come back by accident.
- Category label is now **Tools**, not "Tools & books".
- The pillar is renamed `choosing-kakuro-puzzles`, retitled "How to Choose Kakuro
  Puzzles Worth Solving", and rewritten to be about judging puzzle *material*
  (difficulty spread, whether solutions show grids, cell size, print vs digital)
  rather than buying *books*. No "buy", "shop", "wish list", or gift language.

Physical books are still legitimately discussed — as an accessibility format and
a reason some solvers prefer paper. That is commentary, not a product listing.

## What changed elsewhere, earlier

- **`/pricing`** declares `Software as a service` with named monthly/yearly
  subscriptions, in schema and in copy.
- **`/contact`** publishes `kakurosolver@gmail.com` and what to include for
  billing versus solver issues.
- **`/refunds`** states the 14-day window, period-end cancellation, Paddle as
  merchant of record, and honours EU/EEA/UK withdrawal rights without the
  "you started using it" exception. Linked from `/pricing` (checkout compliance
  expects it), the footer, terms and privacy.

## Before you resubmit

1. **Confirm the deploy is live.** This is how the second rejection happened: the
   fix was committed but Paddle reviewed the previous build. Check the live HTML,
   not the repo — no build of the old code contains the word "Tools" as a
   category label:

   ```bash
   curl -s https://www.kakurosolver.com/learn | grep -c "Tools & books"   # must be 0
   curl -s https://www.kakurosolver.com/ | grep -ci "for sale"            # must be 0
   ```

2. **Check one article page** in a private window and confirm there are no
   product cards under **Go Premium**.

3. **Resubmit**, and state the product plainly in the note:

   > KakuroSolver is a web-based Kakuro puzzle solver. The paid product is a
   > digital subscription ($4.99/month or $39/year) that unlocks unlimited
   > step-by-step explanations, larger grids, unlimited saved puzzles and removes
   > advertising. There are no physical products: no books, no shipping, and no
   > services performed for the buyer. The domain is not for sale.

The last sentence matters. The reviewer is deciding one question — is this a
digital product — and it should not be left to inference.

4. **Set the default payment link** to `https://kakurosolver.com` once approved.
   Live checkout silently refuses unapproved domains.

## If it is rejected a third time

Do not resubmit blind; the email explicitly says an unchanged resubmission repeats
the result. Reply asking which feature was flagged, and name what you checked:

> Could you confirm which feature was flagged? I have removed the affiliate
> product listings and the "books" category, and the domain now presents a single
> digital subscription on /pricing with no physical goods anywhere. I want to fix
> the right thing rather than guess again.

## Guard against regressions

`tests/e2e/verify-all-pages.ts` loads every public page and fails if commerce
language reappears (for-sale, buy now, shipping, book recommendations). Run it
before any resubmission:

```bash
npx tsx tests/e2e/verify-all-pages.ts
```
