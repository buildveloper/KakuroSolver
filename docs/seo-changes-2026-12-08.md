# SEO changes — 2026-12-08

Rule (unchanged from `seo/titles-meta.md`): title ≤ 60 characters including the
` | Kakuro Solver` template; description ≤ 155 characters. No page claims a
result, a ranking or a metric that is not visible on the page.

Every figure below was measured from the running build, not estimated.

## Titles and descriptions

| URL | Before | After | Rendered title | Desc |
|---|---|---|---:|---:|
| `/learn/kakuro-vs-sudoku` | `Kakuro vs Sudoku: Which Is Harder?` | `Kakuro vs Sudoku: Which to Start With?` | **54** | **132** |
| `/kakuro-combinations/3` | `Kakuro combinations for 3 cells` | `Kakuro 3-Cell Combinations and Forced Digits` | **60** | **129** |
| `/learn/four-cell-combinations` | `Kakuro 4-Cell Combinations: Sums 10–30` | `Kakuro 4-Cell Combinations: Every Sum 10–30` | **59** | **151** |
| `/ja` | `カックロソルバー｜無料で解ける組み合わせ表付き` | `カックロソルバー｜無料・手順まで全部見える` | 19 | **59** |

### `/learn/kakuro-vs-sudoku`

- Title and description now mirror the query's own vocabulary: grid and clues,
  how the numbers work, repeating digits, the logic needed, which to try first.
- The H1 is unchanged ("Kakuro vs Sudoku: What Actually Differs") — the article
  standard requires the H1 and the title tag to differ.
- **URL, canonical and hreflang are unchanged.** The slug is not in
  `canonicalArticlePath`, and the translation set is still the same 10 locales,
  so `alternatesFor(path, locale, available)` emits identical output. Pinned by
  a new assertion in `tests/unit/hreflang.test.ts` and verified live: canonical
  is `https://www.kakurosolver.com/learn/kakuro-vs-sudoku` with `ja` present in
  the alternate set.

### `/kakuro-combinations/{length}`

The template is shared by all eight run lengths, so the wording has to be
grammatical for every one. It is: "Kakuro 1-Cell Combinations…" through
"Kakuro 9-Cell Combinations…" all read correctly. No new ICU placeholder was
added, so the other 23 locales keep their own text and their keys are untouched.

"Smallest to largest" and "the totals that decide one cell" are both literally
true of the page — it lists every valid digit set per total and marks the
totals that force a single cell.

### `/learn/four-cell-combinations`

"Every Sum 10–30" is what the page lists. Verified against
`combinationsForLength(4)`, which covers 10 to 30 and nothing else.

## Body changes on `/learn/kakuro-vs-sudoku`

Two additions, no removals:

1. **Comparison table as the second block** (above the fold), five rows: grid
   and clues, how the numbers work, repeating digits, logic needed, which to try
   first. Every cell restates a property of the rules already given in the
   article. No statistics, no invented claims.
2. **"Which should you start with?" section** before the closing "What to take
   away", with links to the solver (`/`), the combination tables
   (`/kakuro-combinations`) and the rules (`/learn/kakuro-rules`).

Word count went from 1,266 to **1,542**, inside the 1,000–1,550 house limit.

## Translations (9 locales)

es, fr, de, pt, it, nl, ja, ko, zh-CN all received the same table and section.
Structure is asserted equal to English, not assumed: 57 blocks, 10 H2s and 7
table rows in every file, enforced by `tests/unit/i18n-articles.test.ts`.

**Machine-translated text is marked.** The literal string `TODO` is banned
from article bodies by `tests/unit/content.test.ts`, so provenance is carried
on the translation record instead:

```ts
reviewTodo?: string;  // src/lib/articles-i18n.ts
```

Each edited entry has
`"Machine-translated 2026-12-08 (comparison table + 'which to start with' section); needs human review."`
and `docs/i18n-todos.md` lists them for review.

The other 14 locale files were not touched and remain empty, which keeps
`translatedLocalesFor()` — and therefore the sitemap and hreflang — identical.

## Bugs found and fixed on the way

1. **fr and it had the FAQ block shifted by one element.** `faq[0].question`
   held the closing paragraph and `internalLinks[0]` held a FAQ answer, which
   `merge()` rendered as the anchor text for the `/kakuro-rules` link. Both are
   repaired.
2. **The same shift in `fr/unique-sums-in-kakuro`**: a 200-character paragraph
   sat in `internalLinks[0]`, pushing the three real anchors down.
3. **Japanese terminology was inconsistent.** `messages/ja/common.json` and the
   translated articles used three spellings for one puzzle: `カクロ` (43),
   `カクロー` (245) and `カックロ` (5). `カクロー` is not the term; the extra
   long-vowel mark reads as a different word. All normalised to `カックロ`
   (293 occurrences in the article corpus, 43 in the UI catalogue), with the
   article JSON re-parsed and its article count checked afterwards.

## Files changed

- `content/articles/bodies/supporting-b.ts` — table and new section
- `content/articles/seo.ts` — two title/description pairs
- `content/articles/i18n/{es,fr,de,pt,it,nl,ja,ko,zh-CN}.json` — translations
- `src/lib/articles-i18n.ts` — `reviewTodo` provenance field
- `messages/en/common.json` — `combinationsPage.lengthTitle/lengthDescription`
- `messages/ja/common.json` — `seo.solverTitle/Description`, `カックロ` spelling
- `scripts/i18n/articles-en.json` — regenerated dump
- `src/app/globals.css` — mobile table sizing
- `tests/unit/{seo-meta,hreflang,redirects}.test.ts`, `tests/e2e/verify-vs-article.ts`

## Mobile

`/learn/kakuro-vs-sudoku` verified at 320×568, 375×667, 390×844 and
768×1024: the table fits its own box, the document does not scroll sideways,
and the canonical and hreflang set are intact on every width
(`tests/e2e/verify-vs-article.ts`).

Pencil marks re-verified on the same widths plus 1280×900 and RTL Arabic, with
touch emulation enabled (`tests/e2e/verify-pencil-marks.ts`).

**Not done: the physical phone check.** Emulated viewports are not a real
device; that step is on the handoff list below.
