import { v } from "convex/values";
import { action, internalMutation, internalQuery, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Everything on this site is free, but AI transcription costs money per call,
 * so it is the one metered feature. The limits are generous and identical for
 * every account — there is no paid tier to upgrade into.
 */
const LIMITS = { day: 15, month: 100, perMinute: 3 };

/**
 * Deployment-wide circuit breaker. At $0 this is only reached under abuse;
 * if it is, photo import stops rather than the bill running on.
 */
const GLOBAL_DAILY_CAP = 1500;

const GLOBAL_KEY = "global";
const MAX_IMAGE_BASE64 = 2_600_000;

function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function monthKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

async function hashImage(imageBase64: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(imageBase64),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Reads one usage row without `.unique()`: Convex has no unique indexes, so a
 * concurrent first write can create a second row and `.unique()` would then
 * throw forever for that owner, permanently locking them out of the feature.
 */
async function findUsage(ctx: QueryCtx | MutationCtx, ownerKey: string) {
  const rows = await ctx.db
    .query("aiUsage")
    .withIndex("by_owner", (q) => q.eq("ownerKey", ownerKey))
    .take(2);
  return rows[0] ?? null;
}

export const quotaStatus = query({
  args: {},
  handler: async (ctx) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) {
      return { allowed: false, reason: "signin" as const, remaining: 0, dayLimit: LIMITS.day };
    }

    const usage = await findUsage(ctx, authUserId);
    const today = dayKey();
    const month = monthKey();
    const dayCount = usage?.dayKey === today ? usage.dayCount : 0;
    const monthCount = usage?.monthKey === month ? usage.monthCount : 0;

    const global = await findUsage(ctx, GLOBAL_KEY);
    const globalCount = global?.dayKey === today ? global.dayCount : 0;

    const exhausted = dayCount >= LIMITS.day || monthCount >= LIMITS.month;
    const atCeiling = globalCount >= GLOBAL_DAILY_CAP;

    return {
      allowed: !exhausted && !atCeiling,
      reason: exhausted
        ? (dayCount >= LIMITS.day ? ("day" as const) : ("month" as const))
        : atCeiling
          ? ("global" as const)
          : undefined,
      dayCount,
      dayLimit: LIMITS.day,
      remaining: Math.max(0, LIMITS.day - dayCount),
    };
  },
});

/**
 * The only place quota changes. It runs as a mutation, so the read, the check
 * and the increment are one transaction — two concurrent imports cannot both
 * see "1 remaining" and both proceed.
 */
export const consumeQuota = internalMutation({
  args: { ownerKey: v.string() },
  handler: async (ctx, args) => {
    const now = Date.now();
    const today = dayKey();
    const month = monthKey();

    const global = await findUsage(ctx, GLOBAL_KEY);
    const globalCount = global?.dayKey === today ? global.dayCount : 0;
    if (globalCount >= GLOBAL_DAILY_CAP) {
      return { ok: false as const, reason: "global" as const, remaining: 0 };
    }

    const usage = await findUsage(ctx, args.ownerKey);
    const dayCount = usage?.dayKey === today ? usage.dayCount : 0;
    const monthCount = usage?.monthKey === month ? usage.monthCount : 0;

    if (dayCount >= LIMITS.day || monthCount >= LIMITS.month) {
      return {
        ok: false as const,
        reason: dayCount >= LIMITS.day ? ("day" as const) : ("month" as const),
        remaining: 0,
      };
    }

    const minuteStart = usage?.minuteWindowStart ?? 0;
    const minuteCount = now - minuteStart < 60_000 ? (usage?.minuteCount ?? 0) : 0;
    if (minuteCount >= LIMITS.perMinute) {
      return { ok: false as const, reason: "burst" as const, remaining: LIMITS.day - dayCount };
    }

    if (usage) {
      await ctx.db.patch("aiUsage", usage._id, {
        dayKey: today,
        monthKey: month,
        dayCount: dayCount + 1,
        monthCount: monthCount + 1,
        minuteWindowStart: minuteStart,
        minuteCount: minuteCount + 1,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("aiUsage", {
        ownerKey: args.ownerKey,
        dayKey: today,
        monthKey: month,
        dayCount: 1,
        monthCount: 1,
        minuteWindowStart: now,
        minuteCount: 1,
        updatedAt: now,
      });
    }

    if (global) {
      await ctx.db.patch("aiUsage", global._id, {
        dayKey: today,
        monthKey: month,
        dayCount: globalCount + 1,
        monthCount: global?.monthKey === month ? global.monthCount + 1 : 1,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("aiUsage", {
        ownerKey: GLOBAL_KEY,
        dayKey: today,
        monthKey: month,
        dayCount: 1,
        monthCount: 1,
        updatedAt: now,
      });
    }

    return { ok: true as const, dayCount: dayCount + 1, remaining: LIMITS.day - dayCount - 1 };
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

type OcrResult = {
  width: number;
  height: number;
  cells: { kind: "white" | "black"; across: number | null; down: number | null }[];
  confidence: number;
};

/**
 * Photo import. The model only transcribes clue cells; the client validates
 * and shows a correction UI before anything is solved.
 *
 * Sign-in is required: a caller-supplied guest token cannot be trusted (it is
 * trivially minted), and an unauthenticated endpoint that costs money per call
 * is an open invitation to drain the account.
 */
export const parsePuzzlePhoto = action({
  args: { imageBase64: v.string(), locale: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<
    | { ok: true; grid: unknown; confidence: number; remaining: number; cached: boolean }
    | {
        ok: false;
        reason:
          | "signin"
          | "quota"
          | "not-configured"
          | "provider"
          | "empty"
          | "malformed"
          | "network"
          | "too-large";
        remaining: number;
      }
  > => {
    const ownerKey = await getAuthUserId(ctx);
    if (!ownerKey) return { ok: false, reason: "signin", remaining: 0 };

    if (args.imageBase64.length > MAX_IMAGE_BASE64) {
      return { ok: false, reason: "too-large", remaining: 0 };
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return { ok: false, reason: "not-configured", remaining: 0 };

    // Re-uploading the same photo after a bad transcription is common, and the
    // hash is cheap compared to a vision call. Cache hits do not touch quota.
    const hash = await hashImage(args.imageBase64);
    const cached = await ctx.runQuery(internal.ai.cachedGrid, { hash });
    if (cached) {
      const remaining = await ctx.runQuery(internal.ai.remainingFor, { ownerKey });
      return {
        ok: true,
        grid: cached.grid,
        confidence: cached.confidence,
        remaining,
        cached: true,
      };
    }

    const quota = await ctx.runMutation(internal.ai.consumeQuota, { ownerKey });
    if (!quota.ok) return { ok: false, reason: "quota", remaining: 0 };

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

      const parsed = JSON.parse(content) as OcrResult;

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

      const grid = {
        width: parsed.width,
        height: parsed.height,
        cells: parsed.cells.map((cell) => ({
          kind: cell.kind,
          across: cell.across,
          down: cell.down,
          value: null,
        })),
      };

      await ctx.runMutation(internal.ai.cacheGrid, {
        hash,
        payload: JSON.stringify({ grid, confidence: parsed.confidence }),
      });

      return {
        ok: true as const,
        grid,
        confidence: parsed.confidence,
        remaining: quota.remaining,
        cached: false,
      };
    } catch {
      return { ok: false as const, reason: "network" as const, remaining: quota.remaining };
    }
  },
});

export const cachedGrid = internalQuery({
  args: { hash: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("aiCache")
      .withIndex("by_hash", (q) => q.eq("hash", args.hash))
      .first();
    if (!row) return null;
    try {
      const parsed = JSON.parse(row.payload) as { grid: unknown; confidence: number };
      return { grid: parsed.grid, confidence: parsed.confidence };
    } catch {
      return null;
    }
  },
});

export const cacheGrid = internalMutation({
  args: { hash: v.string(), payload: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("aiCache")
      .withIndex("by_hash", (q) => q.eq("hash", args.hash))
      .first();
    if (row) {
      await ctx.db.patch("aiCache", row._id, { payload: args.payload });
      return null;
    }
    await ctx.db.insert("aiCache", {
      hash: args.hash,
      kind: "ocr",
      locale: "any",
      payload: args.payload,
      hits: 0,
      createdAt: Date.now(),
    });
    return null;
  },
});

export const remainingFor = internalQuery({
  args: { ownerKey: v.string() },
  handler: async (ctx, args) => {
    const usage = await findUsage(ctx, args.ownerKey);
    const dayCount = usage?.dayKey === dayKey() ? usage.dayCount : 0;
    return Math.max(0, LIMITS.day - dayCount);
  },
});

export { LIMITS, GLOBAL_DAILY_CAP };
