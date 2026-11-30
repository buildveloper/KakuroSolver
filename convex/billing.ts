import { v } from "convex/values";
import { action, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";

const PRODUCTS = {
  monthly: () => process.env.PADDLE_PRICE_MONTHLY ?? "",
  yearly: () => process.env.PADDLE_PRICE_YEARLY ?? "",
};

export const priceIds = query({
  args: {},
  handler: async () => ({
    monthly: PRODUCTS.monthly(),
    yearly: PRODUCTS.yearly(),
    environment: process.env.PADDLE_ENV ?? "sandbox",
  }),
});

export const mySubscription = query({
  args: {},
  handler: async (ctx) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) return null;

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
      .unique();

    const entitlement = await ctx.db
      .query("entitlements")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
      .unique();

    return {
      tier: entitlement?.tier ?? "free",
      plan: subscription?.plan ?? "none",
      status: subscription?.status ?? "none",
      cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd ?? false,
      currentPeriodEnd: subscription?.currentPeriodEnd ?? null,
    };
  },
});

interface PaddleEvent {
  event_id: string;
  event_type: string;
  data: {
    id: string;
    customer_id?: string;
    status?: string;
    current_billing_period?: { ends_at?: string };
    scheduled_change?: { action?: string } | null;
    items?: { price?: { id?: string } }[];
    custom_data?: Record<string, string> | null;
  };
}

function planFromPriceId(priceId: string | undefined): "monthly" | "yearly" | "none" {
  if (!priceId) return "none";
  if (priceId === PRODUCTS.monthly()) return "monthly";
  if (priceId === PRODUCTS.yearly()) return "yearly";
  return "none";
}

function tierForStatus(status: string | undefined): "free" | "premium" {
  if (!status) return "free";
  const active = ["active", "trialing", "past_due"];
  return active.includes(status) ? "premium" : "free";
}

export const applyPaddleEvent = internalMutation({
  args: { payload: v.string() },
  handler: async (ctx, args) => {
    const event = JSON.parse(args.payload) as PaddleEvent;

    const duplicate = await ctx.db
      .query("billingEvents")
      .withIndex("by_event", (q) => q.eq("eventId", event.event_id))
      .unique();
    if (duplicate) return { applied: false, reason: "duplicate" };

    await ctx.db.insert("billingEvents", {
      eventId: event.event_id,
      eventType: event.event_type,
      processedAt: Date.now(),
    });

    const authUserId = event.data.custom_data?.authUserId;
    if (!authUserId) return { applied: false, reason: "no-user" };

    const priceId = event.data.items?.[0]?.price?.id;
    const status = event.data.status ?? "inactive";
    const now = Date.now();

    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
      .unique();

    const periodEnd = event.data.current_billing_period?.ends_at
      ? new Date(event.data.current_billing_period.ends_at).getTime()
      : undefined;

    const cancelAtPeriodEnd =
      event.data.scheduled_change?.action === "cancel" ||
      event.event_type === "subscription.canceled";

    if (existing) {
      await ctx.db.patch("subscriptions", existing._id, {
        paddleCustomerId: event.data.customer_id ?? existing.paddleCustomerId,
        paddleSubscriptionId: event.data.id,
        status,
        priceId,
        plan: planFromPriceId(priceId),
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("subscriptions", {
        authUserId,
        paddleCustomerId: event.data.customer_id,
        paddleSubscriptionId: event.data.id,
        status,
        priceId,
        plan: planFromPriceId(priceId),
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd,
        updatedAt: now,
      });
    }

    const tier = tierForStatus(status);
    const entitlement = await ctx.db
      .query("entitlements")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
      .unique();

    if (entitlement) {
      await ctx.db.patch("entitlements", entitlement._id, { tier, updatedAt: now });
    } else {
      await ctx.db.insert("entitlements", {
        authUserId,
        tier,
        updatedAt: now,
      });
    }

    return { applied: true, tier };
  },
});

/**
 * Customer portal. Paddle returns a short-lived authenticated overview URL
 * that the browser is redirected to.
 */
export const createPortalSession = action({
  args: {},
  handler: async (ctx) => {
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId) return { ok: false as const, reason: "anonymous" as const };

    const subscription = await ctx.runQuery(api.billing.mySubscription, {});
    if (!subscription || subscription.status === "none") {
      return { ok: false as const, reason: "no-subscription" as const };
    }

    const apiKey = process.env.PADDLE_API_KEY;
    const customerId = await ctx.runQuery(internal.billing.customerIdForUser, {
      authUserId,
    });

    if (!apiKey || !customerId) {
      return { ok: false as const, reason: "not-configured" as const };
    }

    const base =
      process.env.PADDLE_ENV === "production"
        ? "https://api.paddle.com"
        : "https://sandbox-api.paddle.com";

    try {
      const response = await fetch(`${base}/customers/${customerId}/portal-sessions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        return { ok: false as const, reason: "provider" as const };
      }

      const data = (await response.json()) as {
        data?: { urls?: { general?: { overview?: string } } };
      };

      const url = data.data?.urls?.general?.overview;
      if (!url) return { ok: false as const, reason: "no-url" as const };

      return { ok: true as const, url };
    } catch {
      return { ok: false as const, reason: "network" as const };
    }
  },
});

export const customerIdForUser = internalQuery({
  args: { authUserId: v.string() },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_auth_user", (q) => q.eq("authUserId", args.authUserId))
      .unique();
    return subscription?.paddleCustomerId ?? null;
  },
});

export const trackEvent = mutation({
  args: {
    kind: v.string(),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("usageEvents", {
      kind: args.kind,
      locale: args.locale,
      path: args.path,
      createdAt: Date.now(),
    });
  },
});

export { PRODUCTS, planFromPriceId, tierForStatus };
