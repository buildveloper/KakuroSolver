# Paddle domain review: what was rejected and what changed

## What Paddle said

> The primary product is not a digital product or service.

Paddle's reviewer loads the domain and reads it. Every page on the site — the
homepage, the solver, the guides, **and `/pricing`** — carried a fixed bottom
banner reading:

> This platform is for sale. Interested in kakurosolver.com? kakurosolver@gmail.com

A reviewer whose job is to confirm "is this selling a digital product or a
service" sees a business-for-sale listing on every page, including the checkout
page. That is the single most likely cause of the rejection.

## Changes made

**1. The for-sale banner is off by default.**
Now gated behind `NEXT_PUBLIC_FORSALE_BANNER`. It only renders when that is
exactly `"true"`. Do not enable it while a payment provider is reviewing the
domain — it reads as selling the business, not a product. If you want the banner
back after Paddle approval, set the variable and redeploy.

**2. `/pricing` now states the product unambiguously.**
Product schema is `Software as a service`, with named monthly and yearly
subscriptions and explicit descriptions ("Recurring monthly access to
KakuroSolver Premium"). The page already showed `$4.99/month` and `$39/year`;
the schema now says the same thing in the language a reviewer's tooling reads.

**3. Contact page added.**
`/contact` publishes `kakurosolver@gmail.com`, what to include for billing
versus solver issues, and points at self-service subscription management. The
privacy policy now names the same address instead of saying "the contact page".
Linked from the footer and included in the sitemap.

**4. Refund policy added at `/refunds`.**
Paddle's checkout compliance guidance requires a refund policy link at checkout.
The page states the 14-day window, that cancellation takes effect at the end of
the paid period, that Paddle issues the refund as merchant of record, and that
EU/EEA/UK withdrawal rights are honoured without the usual "you started using it"
exception. Linked from `/pricing`, the footer, the terms page, and the privacy
page.

## What you should do

1. **Deploy** — the banner change has to be live before you resubmit.
2. **Confirm it is gone**: load `https://www.kakurosolver.com` and
   `https://www.kakurosolver.com/pricing` in a private window and check nothing
   says "for sale". A returning visitor's `localStorage` will not matter, but
   verify the HTML has no such string:
   `curl -s https://www.kakurosolver.com/pricing | grep -i "for sale"` must
   return nothing.
3. **Resubmit the domain** using the link in Paddle's email.
4. **In the resubmission note, state the product plainly.** For example:
   *"KakuroSolver is a web-based Kakuro puzzle solver. The paid product is a
   digital subscription ($4.99/month or $39/year) that unlocks unlimited
   step-by-step explanations, larger grid sizes, unlimited saved puzzles and
   removes advertising. No physical goods, no services performed for the buyer,
   no business-for-sale listing."*

That last sentence matters: it tells the reviewer what they should see, so they
are not guessing from a banner.

## If it is rejected again

Ask them to name the specific feature rather than resubmitting blind. Their email
says a resubmission without changes repeats the same result. The most useful
reply is: *"Could you confirm which feature was flagged? The site sells one thing
— a digital subscription for a browser-based puzzle solver — so I want to fix
the right thing."*

## Things that are NOT the problem

- `/pricing` already showed real prices and a working checkout
- The site has no physical goods, no shipping, no services performed for buyers
- Ads and affiliate links exist but are disabled and unpublished respectively
  (`NEXT_PUBLIC_ADS_ENABLED=false`, affiliate URLs are placeholders)
