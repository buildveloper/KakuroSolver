/**
 * The translated article bundles are produced by `npm run i18n:articles`, not
 * hand-written, so a locale file may legitimately be absent while the corpus is
 * still being translated. Typing the imports here keeps `tsc` honest without
 * requiring all 23 files to exist before the code compiles.
 */
declare module "@content/articles/i18n/*.json" {
  import type { ArticleTranslation } from "@/lib/articles-i18n";
  const value: Record<string, ArticleTranslation>;
  export default value;
}
