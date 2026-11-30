import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { auth } from "./auth";

const http = httpRouter();

auth.addHttpRoutes(http);

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

http.route({
  path: "/paddle/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.PADDLE_WEBHOOK_SECRET;
    if (!secret) {
      return new Response("Webhook not configured", { status: 500 });
    }

    // The raw body must be read before any parsing; re-serializing breaks HMAC.
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("paddle-signature");
    if (!signatureHeader) {
      return new Response("Missing signature", { status: 400 });
    }

    const parts = signatureHeader.split(";");
    const timestamp = parts.find((p) => p.startsWith("ts="))?.slice(3);
    const provided = parts.find((p) => p.startsWith("h1="))?.slice(3);
    if (!timestamp || !provided) {
      return new Response("Invalid signature header", { status: 400 });
    }

    const tsMs = Number(timestamp) * 1000;
    if (!Number.isFinite(tsMs) || Date.now() - tsMs > 5000) {
      return new Response("Stale webhook", { status: 408 });
    }

    const expected = await hmacSha256Hex(secret, `${timestamp}:${rawBody}`);
    if (!timingSafeEqual(expected, provided)) {
      return new Response("Invalid signature", { status: 401 });
    }

    try {
      await ctx.runMutation(internal.billing.applyPaddleEvent, { payload: rawBody });
    } catch {
      // Return 200 so Paddle does not retry a payload we cannot apply.
      return new Response("Processed with errors", { status: 200 });
    }

    return new Response("OK", { status: 200 });
  }),
});

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => new Response("ok", { status: 200 })),
});

export default http;
