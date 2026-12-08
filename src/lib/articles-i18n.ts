import { allArticles, getArticle, type Article } from "@content/articles";

/**
 * Translated article fields, produced by `npm run i18n:articles`.
 *
 * Structural fields (slug, related, minutes, cluster, hrefs, filenames) are not
 * translated on purpose — they are identifiers, not prose.
 */
export interface ArticleTranslation {
  slug: string;
  title: string;
  description: string;
  titleTag: string;
  metaDescription: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
  /**
   * Set while the entry contains machine-translated prose awaiting human
   * review. The literal string "TODO" is banned from article bodies by the
   * content test, so provenance is carried here and listed in
   * docs/i18n-todos.md rather than rendered into the prose.
   */
  reviewTodo?: string;
}

type LocaleFile = Record<string, ArticleTranslation>;

/**
 * Explicit import map rather than a template-literal dynamic import: webpack
 * then emits one chunk per locale instead of one that contains all 23, and a
 * missing file is a type error rather than a runtime 404.
 */
const LOADERS: Record<string, () => Promise<{ default: LocaleFile }>> = {
  es: () => import("@content/articles/i18n/es.json"),
  fr: () => import("@content/articles/i18n/fr.json"),
  de: () => import("@content/articles/i18n/de.json"),
  pt: () => import("@content/articles/i18n/pt.json"),
  it: () => import("@content/articles/i18n/it.json"),
  nl: () => import("@content/articles/i18n/nl.json"),
  ja: () => import("@content/articles/i18n/ja.json"),
  ko: () => import("@content/articles/i18n/ko.json"),
  "zh-CN": () => import("@content/articles/i18n/zh-CN.json"),
  ru: () => import("@content/articles/i18n/ru.json"),
  pl: () => import("@content/articles/i18n/pl.json"),
  tr: () => import("@content/articles/i18n/tr.json"),
  ar: () => import("@content/articles/i18n/ar.json"),
  hi: () => import("@content/articles/i18n/hi.json"),
  sv: () => import("@content/articles/i18n/sv.json"),
  no: () => import("@content/articles/i18n/no.json"),
  da: () => import("@content/articles/i18n/da.json"),
  fi: () => import("@content/articles/i18n/fi.json"),
  id: () => import("@content/articles/i18n/id.json"),
  vi: () => import("@content/articles/i18n/vi.json"),
  fa: () => import("@content/articles/i18n/fa.json"),
  th: () => import("@content/articles/i18n/th.json"),
  uk: () => import("@content/articles/i18n/uk.json"),
};

const cache = new Map<string, Promise<LocaleFile>>();

function loadLocale(locale: string): Promise<LocaleFile> {
  const loader = LOADERS[locale];
  if (!loader) return Promise.resolve({});
  let pending = cache.get(locale);
  if (!pending) {
    pending = loader().then((module) => module.default);
    cache.set(locale, pending);
  }
  return pending;
}

/** Merges a translation over the English article, keeping structural fields. */
function merge(base: Article, translated: ArticleTranslation): Article {
  return {
    ...base,
    title: translated.title,
    description: translated.description,
    titleTag: translated.titleTag,
    metaDescription: translated.metaDescription,
    body: translated.body,
    faq: translated.faq,
    // Anchors are translated; hrefs stay as written in the English source.
    internalLinks: base.internalLinks.map((link, index) => ({
      href: link.href,
      anchor: translated.internalLinks[index] ?? link.anchor,
    })),
  };
}

export function hasTranslation(translation: ArticleTranslation | undefined): boolean {
  return translation != null && translation.body.trim().length > 0;
}

export async function getLocalizedArticle(slug: string, locale: string): Promise<Article | undefined> {
  const base = getArticle(slug);
  if (!base) return undefined;
  if (locale === "en") return base;

  const file = await loadLocale(locale);
  const translated = file[slug];
  return hasTranslation(translated) ? merge(base, translated) : base;
}

/** Every article for a locale, for the /learn index. */
export async function getLocalizedArticles(locale: string): Promise<Article[]> {
  if (locale === "en") return allArticles;

  const file = await loadLocale(locale);
  return allArticles.map((base) => {
    const translated = file[base.slug];
    return hasTranslation(translated) ? merge(base, translated) : base;
  });
}

/** True when this locale serves real translated prose for the article. */
export async function isArticleTranslated(slug: string, locale: string): Promise<boolean> {
  if (locale === "en") return true;
  const file = await loadLocale(locale);
  return hasTranslation(file[slug]);
}

/**
 * Locales that serve real translated prose for this slug, English first.
 *
 * The sitemap and hreflang must only advertise these: every other locale
 * renders the English article and is marked noindex, so listing it would ask
 * Google to crawl a URL that immediately says "do not index me".
 *
 * `loadLocale` memoises per locale, so checking 30 slugs reads 23 files once.
 */
export async function translatedLocalesFor(slug: string): Promise<string[]> {
  const available = ["en"];
  for (const locale of Object.keys(LOADERS)) {
    const file = await loadLocale(locale);
    if (hasTranslation(file[slug])) available.push(locale);
  }
  return available;
}
