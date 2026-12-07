# Title and meta description changes

Date: 2026-12-07  
Rule: title ≤ 60 characters including the ` | Kakuro Solver` template; description ≤ 155 characters. The homepage and localized homepages use `title.absolute` so the brand is not appended twice.

| URL | Current title (rendered length) | New title (rendered length) | Current description (length) | New description (length) |
|---|---|---|---:|---|
| `/` | `Kakuro Solver — solve any grid with step-by-step explanations \| Kakuro Solver` (77) | `Kakuro Solver Online – Free Combination Calculator` (50, absolute) | `Free Kakuro solver. Enter clues or upload a photo, solve instantly, and see the logic behind every cell. Combination reference included.` (136) | `Free Kakuro solver online: enter clues or upload a photo, get the solution and every logical step, plus a full Kakuro combinations chart.` (137) |
| `/kakuro-combinations` | `Kakuro Combinations Chart — 2 to 9 cell totals \| Kakuro Solver` (62) | `Kakuro Combinations Chart: 2–9 Cells \| Kakuro Solver` (52) | `Every valid Kakuro digit combination for runs of 2–9 cells, with counts, excluded digits, and unique-sum detection.` (115) | `Every Kakuro number combination for runs of 2–9 cells, with counts, forced and excluded digits, and unique-sum detection.` (121) |
| `/learn/two-cell-combinations` | `Kakuro Two-Cell Combinations: Sums 3 to 17 \| Kakuro Solver` (58) | `Kakuro 2-Cell Combinations: Sums 3–17 \| Kakuro Solver` (53) | `Kakuro two-cell combinations for every total from 3 to 17, including the four sums that force both digits and the exclusions worth memorising.` (142) | `Kakuro 2-cell combinations for every total from 3 to 17, including the four sums that force both digits and the exclusions worth memorising.` (140) |
| `/learn/three-cell-combinations` | `Kakuro Three-Cell Combinations: Sums 6 to 24 \| Kakuro Solver` (60) | `Kakuro 3-Cell Combinations: Sums 6–24 \| Kakuro Solver` (53) | `Kakuro three-cell combinations for every total from 6 to 24, with combination counts, universal digits, and the totals that decide a single cell.` (145) | `Kakuro 3-cell combinations for every total from 6 to 24, with counts, forced digits, and the sums that decide a single cell.` (124) |
| `/learn/four-cell-combinations` | `Kakuro Four-Cell Combinations: Sums 10 to 30 \| Kakuro Solver` (60) | `Kakuro 4-Cell Combinations: Sums 10–30 \| Kakuro Solver` (54) | `Kakuro four-cell combinations from 10 to 30, why mid-range totals resist enumeration, and the subtraction check that replaces memorising them.` (142) | `Kakuro 4-cell combinations from 10 to 30, why mid-range totals resist enumeration, and the subtraction check that replaces memorising.` (134) |
| `/kakuro-combinations/3/8` | `Kakuro 3-cell combination totalling 8 \| Kakuro Solver` (53) | `Kakuro 3-cell combination totalling 8 \| Kakuro Solver` (53; template already fits) | `A run of 3 cells totalling 8 has 2 valid digit combination(s) in Kakuro. See each set and which digits are ruled out.` (117) | `Valid digit sets for a 3-cell Kakuro run totalling 8 (2 total), plus the digits forced and ruled out.` (101) |
| `/learn/kakuro-vs-sudoku` | `Kakuro vs Sudoku: How the Constraints Differ \| Kakuro Solver` (60) | `Kakuro vs Sudoku: Which Is Harder? \| Kakuro Solver` (50) | `Kakuro vs Sudoku compared: positional versus arithmetic constraints, how the difficulty curves differ, and which solving skills actually transfer.` (146) | `Kakuro vs Sudoku compared: arithmetic versus positional constraints, how difficulty curves differ, and which solving skills actually transfer.` (142) |
| `/learn/kakuro-beginner-mistakes` | `Seven Kakuro Mistakes Beginners Make (and Fixes) \| Kakuro Solver` (64) | `Kakuro Beginner Mistakes to Avoid \| Kakuro Solver` (49) | `Seven Kakuro mistakes beginners make, from ignoring the no-repeat rule to writing candidates as facts, with a practical fix for every one.` (138) | `Seven common Kakuro mistakes beginners make, from ignoring the no-repeat rule to writing candidates as facts, with a practical fix for each.` (140) |
| `/ja` | `Kakuro Solver — どんなグリッドもステップごとの解説付きで解ける \| Kakuro Solver` (55) | `カックロソルバー｜無料で解ける組み合わせ表付き` (23, absolute) | `無料のカックロソルバー。カギを入力するか写真をアップロードすればすぐに解け、すべてのマスの論理がわかります。組み合わせ早見表付き。` (65) | `無料のカックロソルバー。カギを入力するか写真をアップロードすると、解答とすべての論理ステップを表示。組み合わせ表も無料です。` (62) |
| `/pt/kakuro-techniques` | `Técnicas de Kakuro — do single nu às cadeias de contradição \| Kakuro Solver` (75) | `Técnicas de Kakuro: guia completo \| Kakuro Solver` (49) | `Aprenda a escada completa de técnicas de Kakuro com exemplos resolvidos, na ordem em que você deve aplicá-las.` (110) | `Aprenda as técnicas de Kakuro na ordem certa: combinações únicas, singelos escondidos, interseções e cadeias de contradição, com exemplos.` (138) |
| `/nl` | `Kakuro Solver — los elk rooster op met stapsgewijze uitleg \| Kakuro Solver` (74) | `Kakuro-oplosser online – gratis met uitleg` (42, absolute) | `Gratis Kakuro-oplosser. Voer aanwijzingen in of upload een foto, los direct op en zie de logica achter elk vak. Combinatieoverzicht inbegrepen.` (143) | `Gratis Kakuro-oplosser online: voer aanwijzingen in of upload een foto, bekijk de oplossing en elke stap. Met combinatieoverzicht.` (130) |

## Notes

- The homepage currently renders its title twice because `%s | Kakuro Solver` is appended to a title that already begins “Kakuro Solver”. The new homepage title uses `title.absolute`.
- The Japanese and Dutch homepages also use `title.absolute`; both are localized natively, not literal translations.
- The Japanese query export contains `かるくそるばー` (8 impressions, position 5.38). The title uses the standard Japanese term `カックロソルバー`; the description does not force the phonetic spelling.
- The per-sum description is templated and count-neutral: it says `({count} total)` instead of `combination(s)`, so it is grammatical for one or many. The rendered length stays under 155.
- The two-/three-/four-cell titles were already close to the limit. They are shortened to remove the spelled-out numbers and inconsistent dash style, and to put the searched form `Kakuro 2-Cell Combinations` first.
- Descriptions are unique per page. No page claims a ranking, a result, or a metric that is not visible on the page.

## Files changed

- `messages/en/common.json` — `seo.solverTitle`, `seo.solverDescription`, `seo.combinationsTitle`, `seo.combinationsDescription`, `combinationsPage.sumTitle`, `combinationsPage.sumDescription`
- `messages/ja/common.json` — `seo.solverTitle`, `seo.solverDescription`
- `messages/pt/common.json` — `seo.techniquesTitle`, `seo.techniquesDescription`
- `messages/nl/common.json` — `seo.solverTitle`, `seo.solverDescription`
- `content/articles/seo.ts` — `two-cell-combinations`, `three-cell-combinations`, `four-cell-combinations`, `kakuro-vs-sudoku`, `kakuro-beginner-mistakes`
- `src/app/[locale]/page.tsx` — `title.absolute` for the homepage
