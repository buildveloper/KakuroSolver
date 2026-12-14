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

## Machine-translated article prose awaiting human review

`kakuro-vs-sudoku` gained a comparison table and a "which should you start with"
section in every locale that has a translation. The prose is machine
translation, marked on the record itself:

```ts
reviewTodo: "Machine-translated 2026-12-08 (comparison table + 'which to start with' section); needs human review."
```

The literal string `TODO` is banned from article bodies by
`tests/unit/content.test.ts`, so the marker lives on the translation record
(`ArticleTranslation.reviewTodo` in `src/lib/articles-i18n.ts`) rather than in
the prose. These entries need a human pass:

| Locale | File |
|---|---|
| es | `content/articles/i18n/es.json` |
| fr | `content/articles/i18n/fr.json` |
| de | `content/articles/i18n/de.json` |
| pt | `content/articles/i18n/pt.json` |
| it | `content/articles/i18n/it.json` |
| nl | `content/articles/i18n/nl.json` |
| ja | `content/articles/i18n/ja.json` |
| ko | `content/articles/i18n/ko.json` |
| zh-CN | `content/articles/i18n/zh-CN.json` |

While in `fr` and `it`, note that their FAQ arrays had been shifted by one
element (a paragraph had been parsed as a question, and a FAQ answer had become
an internal-link anchor). Both are repaired; keep an eye out for the same
failure mode if the article pipeline is re-run, because
`checkStructure()` validates markdown shape per segment but not cross-segment
alignment.

Japanese term: the corpus used `カクロ` (43), `カクロー` (245) and `カックロ` (5)
for one puzzle. All are now `カックロ`. If new copy is machine-translated, check
the spelling in the output.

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

## 2026-12-10 question-content translations — TODO

These entries were updated by hand in all nine full locales (`es fr de pt it nl
ja ko zh-CN`) and need a native-language review. The `reviewTodo` field on each
record carries the same note:

- `how-to-solve-kakuro`: five-step answer and verified 2×2 example.
- `kakuro-rules`: "what is Kakuro" definition and new title.
- `history-of-kakuro`: definition lead-in and rules link (`zh-CN` has no history
  article, so nothing was added there).
- `kakuro-vs-sudoku`: direct "is Kakuro harder" answer moved to the top, table
  labels, FAQ answer and internal-link fixes.

The Japanese history page had `スudoku` in its meta description and body; both
were corrected to `数独`. Check other language files for the same mixed-script
typo if the article pipeline is re-run.

## 2026-12-14 Japanese SEO strings — native review

These were changed by hand for the Japanese homepage and combination pages.
Review the wording, but **do not change `かるくそるばー` to `カックロソルバー`**:
the hiragana form is deliberate. It matches the query `かるくそるば` (position 2
in the Dec 2–12 export), while `カックロソルバー` stays alongside it as the
standard name.

- `seo.solverTitle`: `かるくそるばー｜無料カックロソルバー・手順表示`
- `seo.solverDescription`: `かるくそるばー（カックロソルバー）は無料。数字を入れるか写真を撮るだけで、解答と使った手順を1つずつ確認できます。組み合わせ表つき。`
- `home.h1`: `かるくそるばー（カックロソルバー）— 解き方を表示`
- `combinationsPage.lengthTitle`: `Kakuro {length}マス組み合わせ：印刷できる早見表`
- `combinationsPage.lengthDescription`: `Kakuro {length}マスの全合計と数字の組み合わせを、印刷できる早見表とCSVで一覧。ソルバーへのリンク付き。`
- `combinationsPage.cheatSheetHeading`: `カックロ {length}マス早見表`
- `combinationsPage.cheatSheetNote`: `ソルバーと同じ計算で作った、すべての有効な数字の組み合わせです。印刷するかCSVで保存できます。`
- `combinationsPage.printCheatSheet`: `早見表を印刷`
- `combinationsPage.downloadCsv`: `CSVをダウンロード`
- `four-cell-combinations` / `five-cell-combinations` `titleTag` and
  `metaDescription` in `content/articles/i18n/ja.json` now promise the printable
  table and CSV. Review the punctuation and the `10〜30` / `15〜35` ranges.

## 2026-12-14 combination-page translation gaps

- The four new `combinationsPage` keys (`cheatSheetHeading`, `cheatSheetNote`,
  `printCheatSheet`, `downloadCsv`) exist in all 24 locales. Only `en` and `ja`
  are written; the other 22 hold English placeholders. Translate before the
  cheat sheet is treated as fully localised.
- The English plus Japanese `lengthTitle` / `lengthDescription` promise the
  printable chart. The other 22 locales still use the old copy and do not
  promise it. Do not translate the new English promise without also checking
  the 60/155-character limits.
- The numeric tables in the translated four-/five-cell article bodies were
  corrected everywhere they existed (`de es fr it ja ko nl pt zh-CN`). The
  surrounding sentence about the peak count is corrected in Japanese only; the
  other translations still describe the old peak and need a native pass.

## Support feature strings — TODO

`messages/<locale>/common.json` now has a `support` namespace in all 24 locales:
`region`, `inline`, `cardTitle`, `cardBody`, `cardShort`, `cta`, `notNow`,
`dismiss`, `footer`. The non-English values were written manually and have not
been reviewed by native speakers. The `inline` value must keep the
`<link>…</link>` rich-text tag. Review before treating the support prompt as
fully localised.
