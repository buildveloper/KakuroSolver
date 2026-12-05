/**
 * ads.txt — authorises Google to sell this site's inventory.
 *
 * Served from a route rather than a static file so the publisher id is not
 * committed to the repository. Returns 404 until ADSENSE_PUB_ID is set, which
 * is what AdSense expects for an unverified site.
 */
export function GET() {
  const pubId = process.env.ADSENSE_PUB_ID;

  if (!pubId) {
    return new Response("Not configured", { status: 404 });
  }

  return new Response(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
