import { articles, type ArticleMeta } from "./meta";
import { howToSolveKakuro } from "./bodies/fundamentals";
import { kakuroCombinations } from "./bodies/combinations-body";
import { kakuroTechniques } from "./bodies/techniques-body";
import { kakuroRules } from "./bodies/rules-body";
import { bestKakuroBooks } from "./bodies/books-body";
import { supportingBodiesA } from "./bodies/supporting-a";
import { supportingBodiesB } from "./bodies/supporting-b";
import { expansions } from "./bodies/expansions";
import { pillarExpansions } from "./bodies/pillar-expansions";
import { finalTouches } from "./bodies/final-touches";
import { topUps } from "./bodies/top-ups";
import { articleSeo, articleLinks, articleImages } from "./seo";

const pillarBodies: Record<string, string> = {
  "how-to-solve-kakuro": howToSolveKakuro,
  "kakuro-combinations": kakuroCombinations,
  "kakuro-techniques": kakuroTechniques,
  "kakuro-rules": kakuroRules,
  "choosing-kakuro-puzzles": bestKakuroBooks,
};

const supportingBodies: Record<string, string> = {
  ...supportingBodiesA,
  ...supportingBodiesB,
};

export interface Article extends ArticleMeta {
  body: string;
  titleTag: string;
  metaDescription: string;
  internalLinks: { anchor: string; href: string }[];
  images: { filename: string; alt: string }[];
}

export const allArticles: Article[] = articles.map((meta) => {
  const base = pillarBodies[meta.slug] ?? supportingBodies[meta.slug];
  if (!base) throw new Error(`Missing article body for ${meta.slug}`);
  const extra = pillarExpansions[meta.slug] ?? expansions[meta.slug] ?? "";
  const tail = finalTouches[meta.slug] ?? "";
  const filler = topUps[meta.slug] ?? "";

  const seo = articleSeo[meta.slug];
  if (!seo) throw new Error(`Missing SEO copy for ${meta.slug}`);

  return {
    ...meta,
    body: `${base}${extra}${tail}${filler}`,
    titleTag: seo.titleTag,
    metaDescription: seo.metaDescription,
    internalLinks: articleLinks[meta.slug] ?? [],
    images: articleImages[meta.slug] ?? articleImages.default,
  };
});

export function getArticle(slug: string): Article | undefined {
  return allArticles.find((article) => article.slug === slug);
}

export function getRelated(slug: string): Article[] {
  const article = getArticle(slug);
  if (!article) return [];
  return article.related
    .map((relatedSlug) => getArticle(relatedSlug))
    .filter((item): item is Article => item !== undefined);
}

export function getPillarFor(slug: string): Article | undefined {
  const article = getArticle(slug);
  if (!article?.pillarSlug) return undefined;
  return getArticle(article.pillarSlug);
}

/**
 * Cluster display names live in the `articles` message namespace so they can be
 * translated. Consumers call `t(CLUSTER_KEYS[cluster])`.
 */
export const CLUSTER_KEYS: Record<string, string> = {
  fundamentals: "clusterFundamentals",
  combinations: "clusterCombinations",
  techniques: "clusterTechniques",
  practice: "clusterPractice",
  comparisons: "clusterComparisons",
  products: "clusterProducts",
};

export function articlesByCluster(): Record<string, Article[]> {
  const grouped: Record<string, Article[]> = {};
  for (const article of allArticles) {
    grouped[article.cluster] ??= [];
    grouped[article.cluster].push(article);
  }
  for (const key of Object.keys(grouped)) {
    grouped[key].sort((a, b) => {
      const aPillar = a.pillarSlug ? 1 : 0;
      const bPillar = b.pillarSlug ? 1 : 0;
      if (aPillar !== bPillar) return aPillar - bPillar;
      return a.title.localeCompare(b.title);
    });
  }
  return grouped;
}

export { articles, type ArticleMeta };
