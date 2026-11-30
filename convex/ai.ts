import { v } from "convex/values";
import { action, internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";
import { isPremium } from "./users";

const LIMITS = {
  free: { day: 3, month: 20, burstPerMinute: 2 },
  premium: { day: 30, month: 400, burstPerMinute: 8 },
};

function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function monthKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export const tierForOwner = internalMutation({
  args: { ownerKey: v.string() },
  handler: async (ctx, args): Promise<"free" | "premium"> => {
    if (args.ownerKey.startsWith("guest:")) return "free";
    return (await isPremium(ctx, args.ownerKey)) ? "premium" : "free";
  },
});

export const quotaStatus = query({
  args: { guestToken: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    const ownerKey = authUserId ?? (args.guestToken ? `guest:${args.guestToken}` : null);
    if (!ownerKey) return { allowed: false, reason: "anonymous" as const };

    const premium = authUserId ? await isPremium(ctx, authUserId) : false;
    const limits = premium ? LIMITS.premium : LIMITS.free;

    const usage = await ctx.db
      .query("aiUsage")
      .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
      .unique();

    const today = dayKey();
    const month = monthKey();
    const dayCount = usage?.dayKey === today ? usage.dayCount : 0;
    const monthCount = usage?.monthKey === month ? usage.monthCount : 0;

    return {
      allowed: dayCount < limits.day && monthCount < limits.month,
      tier: premium ? ("premium" as const) : ("free" as const),
      dayCount,
      monthCount,
      dayLimit: limits.day,
      monthLimit: limits.month,
      remaining: Math.max(0, limits.day - dayCount),
      warn: dayCount / limits.day >= 0.8,
    };
  },
});

export const consumeQuota = internalMutation({
  args: { ownerKey: v.string(), tier: v.union(v.literal("free"), v.literal("premium")) },
  handler: async (ctx, args) => {
    const limits = args.tier === "premium" ? LIMITS.premium : LIMITS.free;
    const today = dayKey();
    const month = monthKey();

    const usage = await ctx.db
      .query("aiUsage")
      .withIndex("by_owner", (q) => q.eq("ownerKey", args.ownerKey))
      .unique();

    if (!usage) {
      await ctx.db.insert("aiUsage", {
        ownerKey: args.ownerKey,
        dayKey: today,
        monthKey: month,
        dayCount: 1,
        monthCount: 1,
        updatedAt: Date.now(),
      });
      return { ok: true, dayCount: 1, remaining: limits.day - 1 };
    }

    const dayCount = usage.dayKey === today ? usage.dayCount : 0;
    const monthCount = usage.monthKey === month ? usage.monthCount : 0;

    if (dayCount >= limits.day || monthCount >= limits.month) {
      return {
        ok: false,
        reason: dayCount >= limits.day ? "day" : "month",
        dayCount,
        remaining: 0,
      };
    }

    await ctx.db.patch("aiUsage", usage._id, {
      dayKey: today,
      monthKey: month,
      dayCount: dayCount + 1,
      monthCount: monthCount + 1,
      updatedAt: Date.now(),
    });

    return { ok: true, dayCount: dayCount + 1, remaining: limits.day - dayCount - 1 };
  },
});

export const recordFeedback = mutation({
  args: {
    kind: v.string(),
    ref: v.string(),
    vote: v.union(v.literal("up"), v.literal("down")),
    comment: v.optional(v.string()),
    locale: v.string(),
    guestToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const authUserId = await getAuthUserId(ctx);
    const ownerKey = authUserId ?? (args.guestToken ? `guest:${args.guestToken}` : undefined);

    await ctx.db.insert("aiFeedback", {
      ownerKey,
      kind: args.kind,
      ref: args.ref,
      vote: args.vote,
      comment: args.comment?.slice(0, 400),
      locale: args.locale,
      createdAt: Date.now(),
    });

    return { recorded: true };
  },
});

export const feedbackSummary = query({
  args: { kind: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const rows = args.kind
      ? await ctx.db
          .query("aiFeedback")
          .withIndex("by_kind_vote", (q) => q.eq("kind", args.kind!))
          .collect()
      : await ctx.db.query("aiFeedback").collect();

    const up = rows.filter((row) => row.vote === "up").length;
    const down = rows.filter((row) => row.vote === "down").length;
    return { up, down, total: up + down };
  },
});

const OCR_SCHEMA = {
  type: "object",
  properties: {
    width: { type: "integer" },
    height: { type: "integer" },
    cells: {
      type: "array",
      items: {
        type: "object",
        properties: {
          kind: { type: "string", enum: ["white", "black"] },
          across: { type: ["integer", "null"] },
          down: { type: ["integer", "null"] },
        },
        required: ["kind", "across", "down"],
        additionalProperties: false,
      },
    },
    confidence: { type: "number" },
  },
  required: ["width", "height", "cells", "confidence"],
  additionalProperties: false,
};

const EXPLAIN_SCHEMA = {
  type: "object",
  properties: {
    explanation: { type: "string" },
    technique: { type: "string" },
    confidence: { type: "number" },
  },
  required: ["explanation", "technique", "confidence"],
  additionalProperties: false,
};

/**
 * Photo import. The model only transcribes clue cells; the client validates
 * and shows a correction UI before anything is solved.
 */
export const parsePuzzlePhoto = action({
  args: { imageBase64: v.string(), locale: v.string(), guestToken: v.optional(v.string()) },
  handler: async (
    ctx,
    args,
  ): Promise<
    | { ok: true; grid: unknown; confidence: number; remaining: number; tier: "free" | "premium" }
    | {
        ok: false;
        reason: "anonymous" | "quota" | "not-configured" | "provider" | "empty" | "malformed" | "network";
        remaining: number;
      }
  > => {
    const authUserId = await getAuthUserId(ctx);
    const ownerKey = authUserId ?? (args.guestToken ? `guest:${args.guestToken}` : null);
    if (!ownerKey) return { ok: false, reason: "anonymous", remaining: 0 };

    const tier = await ctx.runMutation(internal.tier.tierForOwner, { ownerKey });

    const quota = await ctx.runMutation(internal.ai.consumeQuota, { ownerKey, tier });
    if (!quota.ok) {
      return { ok: false, reason: "quota", remaining: 0 };
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return { ok: false, reason: "not-configured", remaining: quota.remaining };
    }

    const prompt = [
      "You are transcribing a printed Kakuro puzzle from a photo into a grid.",
      "Return the full rectangular grid. A black clue cell has a numeric across total, a numeric down total, or both; use null for a missing total.",
      "White play cells have kind 'white' and null totals.",
      "Read the clue numbers exactly as printed. Do not solve the puzzle. Do not invent clues.",
      `The user's interface language is ${args.locale}; ignore it for transcription.`,
    ].join(" ");

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen/qwen3.8-27b",
          temperature: 0,
          max_completion_tokens: 4000,
          messages: [
            { role: "system", content: prompt },
            {
              role: "user",
              content: [
                { type: "text", text: "Transcribe this Kakuro grid." },
                {
                  type: "image_url",
                  image_url: { url: `data:image/jpeg;base64,${args.imageBase64}` },
                },
              ],
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "kakuro_grid", strict: true, schema: OCR_SCHEMA },
          },
        }),
      });

      if (!response.ok) {
        return { ok: false as const, reason: "provider" as const, remaining: quota.remaining };
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        return { ok: false as const, reason: "empty" as const, remaining: quota.remaining };
      }

      const parsed = JSON.parse(content) as {
        width: number;
        height: number;
        cells: { kind: "white" | "black"; across: number | null; down: number | null }[];
        confidence: number;
      };

      if (
        !Number.isInteger(parsed.width) ||
        !Number.isInteger(parsed.height) ||
        parsed.width < 3 ||
        parsed.width > 21 ||
        parsed.height < 3 ||
        parsed.height > 21 ||
        parsed.cells.length !== parsed.width * parsed.height
      ) {
        return { ok: false as const, reason: "malformed" as const, remaining: quota.remaining };
      }

      return {
        ok: true as const,
        grid: {
          width: parsed.width,
          height: parsed.height,
          cells: parsed.cells.map((cell) => ({
            kind: cell.kind,
            across: cell.across,
            down: cell.down,
            value: null,
          })),
        },
        confidence: parsed.confidence,
        remaining: quota.remaining,
        tier,
      };
    } catch {
      return { ok: false as const, reason: "network" as const, remaining: quota.remaining };
    }
  },
});

/**
 * Grounded explanation for a single step. The prompt contains only the
 * deterministic step record, so the model explains given facts rather than
 * inventing a solution.
 */
export const explainStep = action({
  args: {
    locale: v.string(),
    stepKind: v.string(),
    cellLabel: v.string(),
    runLength: v.number(),
    runSum: v.number(),
    digit: v.number(),
    direction: v.string(),
    guestToken: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<
    | { ok: true; explanation: string; technique: string; confidence: number; remaining: number; tier: "free" | "premium" }
    | {
        ok: false;
        reason: "anonymous" | "quota" | "not-configured" | "provider" | "empty" | "network";
        remaining: number;
      }
  > => {
    const authUserId = await getAuthUserId(ctx);
    const ownerKey = authUserId ?? (args.guestToken ? `guest:${args.guestToken}` : null);
    if (!ownerKey) return { ok: false, reason: "anonymous", remaining: 0 };

    const tier = await ctx.runMutation(internal.tier.tierForOwner, { ownerKey });

    const quota = await ctx.runMutation(internal.ai.consumeQuota, { ownerKey, tier });
    if (!quota.ok) {
      return { ok: false as const, reason: "quota" as const, remaining: 0 };
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return { ok: false as const, reason: "not-configured" as const, remaining: quota.remaining };
    }

    const system = [
      "You explain one already-determined Kakuro step to a learner.",
      "Use only the facts given. Do not add cells, digits, or techniques that are not implied.",
      "Write 2 sentences maximum, in the user's language.",
      'Respond as JSON: {"explanation": string, "technique": string, "confidence": number}.',
    ].join(" ");

    const facts = [
      `Step type: ${args.stepKind}.`,
      `Cell: ${args.cellLabel}.`,
      `Run: ${args.runLength} cells ${args.direction}, clue total ${args.runSum}.`,
      `Digit placed: ${args.digit}.`,
      `Answer in this language: ${args.locale}.`,
    ].join(" ");

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          temperature: 0.2,
          max_completion_tokens: 300,
          messages: [
            { role: "system", content: system },
            { role: "user", content: facts },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "step_explanation", strict: true, schema: EXPLAIN_SCHEMA },
          },
        }),
      });

      if (!response.ok) {
        return { ok: false as const, reason: "provider" as const, remaining: quota.remaining };
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        return { ok: false as const, reason: "empty" as const, remaining: quota.remaining };
      }

      const parsed = JSON.parse(content) as {
        explanation: string;
        technique: string;
        confidence: number;
      };

      return { ok: true as const, ...parsed, remaining: quota.remaining, tier };
    } catch {
      return { ok: false as const, reason: "network" as const, remaining: quota.remaining };
    }
  },
});

export { LIMITS };
