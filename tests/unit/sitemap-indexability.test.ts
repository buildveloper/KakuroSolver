import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Search Console reported "Excluded by noindex" and "Page with redirect" at
 * scale because the sitemap advertised untranslated article URLs (which are
 * served noindex) and the proxy 307'd crawlers off the canonical root. These
 * assertions pin the two fixes at the source level, the same way
 * `indexnow.test.ts` guards its own duplicated lists.
 */
const root = process.cwd();
const read = (...parts: string[]) => readFileSync(join(root, ...parts), "utf8");

describe("sitemap indexability", () => {
  it("filters article locales to those with a real translation", () => {
    const sitemap = read("src", "app", "sitemap.ts");

    const articleLoop = /for \(const article of allArticles\)[\s\S]*?\n  \}/.exec(sitemap);
    expect(articleLoop, "expected an article loop in sitemap.ts").not.toBeNull();

    expect(articleLoop![0]).toContain("translatedLocalesFor(article.slug)");
    // The regression: iterating routing.locales for articles regardless.
    expect(articleLoop![0]).not.toContain("routing.locales");
  });

  it("keeps fully localised static and combination paths on every locale", () => {
    const sitemap = read("src", "app", "sitemap.ts");

    const staticLoop = /for \(const entry of STATIC_PATHS\)[\s\S]*?\n  \}/.exec(sitemap);
    expect(staticLoop?.[0]).toContain("routing.locales");
  });

  it("limits top-level pillar URLs to locales with a real translation", () => {
    const sitemap = read("src", "app", "sitemap.ts");
    const script = read("scripts", "indexnow.mjs");

    expect(sitemap).toContain("if (PILLAR_SLUGS[entry.path]) continue;");
    expect(sitemap).toMatch(/const available = await translatedLocalesFor\(slug\)/);
    expect(script).toContain("PILLAR_SLUGS");
    expect(script).toContain('for (const locale of ["en", ...(translated[slug] ?? [])])');
  });
});

describe("hreflang", () => {
  it("narrows alternates to the passed locale set and emits x-default", () => {
    const seo = read("src", "lib", "seo.ts");

    expect(seo).toContain("available?: readonly string[]");
    expect(seo).toContain('"x-default"');
  });

  it("passes the translation set and the canonical path from article metadata", () => {
    const view = read("src", "components", "content", "ArticleView.tsx");
    expect(view).toContain("const path = canonicalArticlePath[slug] ?? `/learn/${slug}`;");
    expect(view).toMatch(/alternatesFor\(path, locale, available\)/);
  });
});

describe("IndexNow submission", () => {
  it("only submits article locales that are translated", () => {
    const script = read("scripts", "indexnow.mjs");

    const articleLoop = /for \(const slug of slugs\)[\s\S]*?\n    \}/.exec(script);
    expect(articleLoop, "expected an article loop in indexnow.mjs").not.toBeNull();
    expect(articleLoop![0]).toContain("translated[slug]");
    expect(articleLoop![0]).not.toContain("of locales");
  });

  it("mirrors the runtime translation check by reading the generated JSON", () => {
    const script = read("scripts", "indexnow.mjs");
    expect(script).toContain("function readTranslatedLocales");
    expect(script).toContain("articles\", \"i18n\"");
  });
});

describe("crawler locale handling", () => {
  it("never redirects crawlers off the canonical root", () => {
    const proxy = read("src", "proxy.ts");

    // A detection-free middleware instance for bots.
    expect(proxy).toMatch(/createMiddleware\(\{\s*\.\.\.routing,\s*localeDetection: false\s*\}\)/);

    // The bot branch must use it, and must opt out of shared caching because
    // the same URL resolves differently for humans.
    const botBranch = /if \(BOT_USER_AGENT\.test[\s\S]*?\n  \}/.exec(proxy);
    expect(botBranch, "expected a bot branch in proxy.ts").not.toBeNull();
    expect(botBranch![0]).toContain("crawlMiddleware(");
    expect(botBranch![0]).toContain("no-store");
  });

  it("checks the user agent before the locale cookie", () => {
    const proxy = read("src", "proxy.ts");
    const botIndex = proxy.indexOf("BOT_USER_AGENT.test");
    const cookieIndex = proxy.indexOf("request.cookies.get(LOCALE_COOKIE)");

    expect(botIndex).toBeGreaterThan(-1);
    expect(cookieIndex).toBeGreaterThan(-1);
    expect(botIndex).toBeLessThan(cookieIndex);
  });
});
