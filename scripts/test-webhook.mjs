/**
 * Verifies the live Paddle webhook: builds a correctly signed payload with the
 * production secret and posts it to the Convex HTTP action. A 200 proves the
 * HMAC path and the event handler both work end to end.
 *
 *   node scripts/test-webhook.mjs
 */
import { createHmac } from "node:crypto";

const URL = "https://elegant-aardvark-664.convex.site/paddle/webhook";
const SECRET = process.env.PADDLE_WEBHOOK_SECRET;

if (!SECRET) {
  console.error("PADDLE_WEBHOOK_SECRET is not set in this shell.");
  process.exit(1);
}

const payload = {
  event_id: `evt_test_${Date.now()}`,
  event_type: "subscription.activated",
  data: {
    id: "sub_test_webhook_verification",
    customer_id: "ctm_test_webhook",
    status: "active",
    custom_data: { authUserId: "webhook-verification-probe" },
    items: [{ price: { id: process.env.PADDLE_PRICE_YEARLY ?? "pri_unknown" } }],
    current_billing_period: { ends_at: new Date(Date.now() + 31536000000).toISOString() },
    scheduled_change: null,
  },
};

const body = JSON.stringify(payload);

async function attempt(label, signature, rawBody) {
  const response = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Signature": signature },
    body: rawBody,
  });
  const text = await response.text();
  console.log(`${label}: HTTP ${response.status} — ${text.slice(0, 80)}`);
  return response.status;
}

const ts = String(Math.floor(Date.now() / 1000));
const hmac = createHmac("sha256", SECRET).update(`${ts}:${body}`, "utf8").digest("hex");

const good = await attempt("valid signature", `ts=${ts};h1=${hmac}`, body);
const badTs = String(Math.floor(Date.now() / 1000) - 60);
const staleHmac = createHmac("sha256", SECRET).update(`${badTs}:${body}`, "utf8").digest("hex");
const stale = await attempt("stale signature", `ts=${badTs};h1=${staleHmac}`, body);
const tampered = await attempt("bad signature", `ts=${ts};h1=${"0".repeat(64)}`, body);

console.log("");
console.log(good === 200 ? "PASS valid signature accepted" : "FAIL valid signature rejected");
console.log(stale === 408 ? "PASS stale signature rejected" : "FAIL stale not rejected");
console.log(tampered === 401 ? "PASS tampered signature rejected" : "FAIL tampered not rejected");
