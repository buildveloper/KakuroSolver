import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { auth } from "./auth";

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => new Response("ok", { status: 200 })),
});

/**
 * Crawlers must not inflate click counts. Copied from src/lib/geo.ts because
 * the Convex bundle cannot import from the Next.js source tree.
 */
const BOT_UA =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headless/i;

/**
 * Managed affiliate redirect.
 *
 * Public by design: that is what makes a click measurable. It records the code,
 * the landing site's path, a referrer host and a country, and stores no IP or
 * user agent. A click on an unknown or inactive code still resolves somewhere
 * useful rather than showing a dead end, but is not counted.
 */
http.route({
  pathPrefix: "/go/",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const url = new URL(request.url);
    const code = decodeURIComponent(url.pathname.replace(/^\/go\//, "")).trim().toLowerCase();

    const notFound = () =>
      new Response(null, {
        status: 302,
        headers: { location: "/sponsor", "cache-control": "no-store" },
      });

    if (!code || code.length > 64) return notFound();
    if (BOT_UA.test(request.headers.get("user-agent") ?? "")) return notFound();

    // Host only: a full referrer URL would leak the visitor's previous page.
    const referrerHeader = request.headers.get("referer");
    let referrer: string | undefined;
    if (referrerHeader) {
      try {
        referrer = new URL(referrerHeader).host;
      } catch {
        referrer = undefined;
      }
    }

    const locale = url.searchParams.get("l") ?? undefined;

    const hit = await ctx.runMutation(internal.tracking.recordClick, {
      code,
      locale,
      referrer,
      country: request.headers.get("x-vercel-ip-country") ?? undefined,
    });

    if (!hit) return notFound();

    return new Response(null, {
      status: 302,
      headers: { location: hit.url, "cache-control": "no-store" },
    });
  }),
});

export default http;
