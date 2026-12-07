# i18n review TODOs

The DeepSeek translation pipeline is configured but the account returned HTTP 402
(Insufficient Balance) during this run, so the new strings were added manually.

No string below is marked with a visible "TODO" in the UI. This file is the review
list.

## Needs translation before the feature is shown outside English

These keys are rendered by the clue panel on every locale. Non-English values are
currently English placeholders:

- `solver.showAllCombinations`
- `solver.hideEliminated`
- `solver.resetRunEliminations`
- `solver.resetAllEliminations`
- `solver.ruledOut`
- `solver.digitUnused`
- `solver.hiddenByElimination`
- `solver.noCombinationForDigits`

## Pencil-mark strings — TODO

Hand-written for `en`, `es`, `ja`, `pt` and `nl`. These keys still hold English
placeholders in the other 19 locales and need translating before the feature is
shown there. The `{row}`, `{column}`, `{digit}` and `{digits}` placeholders must
be preserved exactly.

- `solver.markModeLabel`
- `solver.markModeGrid`
- `solver.markModeList`
- `solver.marksForCell`
- `solver.marksHint`
- `solver.markPickCell`
- `solver.markRemoved`
- `solver.markRestored`
- `solver.markCandidate`
- `solver.markStruck`
- `solver.marksNone`
- `a11y.cellWhiteMarks`

## Review the manual translations

`home.solverCapability` was translated by hand into all 23 non-English locales.
Please review the wording, especially Arabic, Persian, Hindi, Thai and Ukrainian.

## English-only content kept out of non-English pages

These keys exist in every locale for structural parity but are rendered only on the
English homepage / English combination-sum pages. Non-English values are English
placeholders and are not currently displayed:

- `home.introTitle`
- `home.introBody`
- `home.faq4Q`, `home.faq4A`
- `home.faq5Q`, `home.faq5A`
- `combinationsPage.insightHeading`
- `combinationsPage.insightUnique`
- `combinationsPage.insightMultiple`
- `combinationsPage.insightEvery`
- `combinationsPage.insightNever`
- `combinationsPage.frequencyHeading`
- `combinationsPage.frequencyLine`
- `combinationsPage.exampleHeading`
- `combinationsPage.exampleBody`
- `combinationsPage.exampleExcluded`

If these sections are enabled for all locales later, run:

```bash
DEEPSEEK_API_KEY=... npm run i18n:build
```

The cache will only re-translate keys whose English text changed.
