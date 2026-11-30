import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const upsertBatch = mutation({
  args: {
    articles: v.array(
      v.object({
        slug: v.string(),
        locale: v.string(),
        cluster: v.string(),
        pillarSlug: v.optional(v.string()),
        title: v.string(),
        description: v.string(),
        body: v.string(),
        minutes: v.number(),
        faq: v.array(v.object({ question: v.string(), answer: v.string() })),
      }),
    ),
  },
  handler: async (ctx, args) => {
    let inserted = 0;
    let updated = 0;

    for (const article of args.articles) {
      const existing = await ctx.db
        .query("articles")
        .withIndex("by_slug_locale", (q) =>
          q.eq("slug", article.slug).eq("locale", article.locale),
        )
        .unique();

      if (existing) {
        await ctx.db.patch("articles", existing._id, {
          ...article,
          published: true,
          updatedAt: Date.now(),
        });
        updated++;
      } else {
        await ctx.db.insert("articles", {
          ...article,
          published: true,
          updatedAt: Date.now(),
        });
        inserted++;
      }
    }

    return { inserted, updated };
  },
});

export const bySlug = query({
  args: { slug: v.string(), locale: v.string() },
  handler: async (ctx, args) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_slug_locale", (q) =>
        q.eq("slug", args.slug).eq("locale", args.locale),
      )
      .unique();
    if (!article || !article.published) return null;
    return article;
  },
});

export const listByLocale = query({
  args: { locale: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_locale", (q) => q.eq("locale", args.locale))
      .collect();
    return rows
      .filter((row) => row.published)
      .map((row) => ({
        slug: row.slug,
        title: row.title,
        description: row.description,
        cluster: row.cluster,
        pillarSlug: row.pillarSlug ?? null,
        minutes: row.minutes,
      }));
  },
});

export const availableLocales = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_slug_locale")
      .collect();
    return rows
      .filter((row) => row.slug === args.slug && row.published)
      .map((row) => row.locale);
  },
});
