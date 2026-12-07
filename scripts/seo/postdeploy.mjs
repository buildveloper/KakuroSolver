/**
 * Post-deploy SEO checks. Read-only: it never changes the live site.
 *
 *   npm run seo:postdeploy
 *
 * It checks the host redirects, samples the live sitemap for 200/canonical/
 * no-noindex, and then tells the operator to run IndexNow. It does not submit
 * IndexNow itself, so a bad deploy cannot notify search engines before the
 * checks pass.
 */

function canonicalOrigin(value) {
  const clean = value.replace(/\/$/, "");
  try {
    const url = new URL(clean);
    if (url.hostname === "kakurosolver.com" || url.hostname === "www.kakurosolver.com") {
      return "https://www.kakurosolver.com";
    }
  } catch {
    // Keep non-URL values intact; the default below is valid.
  }
  return clean;
}

const SITE = canonicalOrigin(process.env.SITE_URL ?? "https://www.kakurosolver.com");

async function head(url) {
  const response = await fetch(url, {
    redirect: "manual",
    headers: { "user-agent": "KakuroSolver-SEO-Check/1.0" },
  });
  const location = response.headers.get("location");
  return {
    status: response.status,
    location: location ? new URL(location, url).toString() : null,
  };
}

function report(label, ok, detail) {
  console.log(`${ok ? "PASS" : "WARN"} ${label}: ${detail}`);
  return ok;
}

async function checkHosts() {
  console.log("Host checks");
  const www = await head(`${SITE}/`);
  report("www 200", www.status === 200, `${www.status}`);

  const apex = await head("https://kakurosolver.com/");
  report(
    "apex -> www",
    [301, 308].includes(apex.status) && (apex.location ?? "").startsWith("https://www."),
    `${apex.status} ${apex.location ?? ""}`,
  );

  const httpApex = await head("http://kakurosolver.com/");
  report(
    "http apex permanent redirect",
    [301, 308].includes(httpApex.status),
    `${httpApex.status} ${httpApex.location ?? ""}`,
  );

  const pricing = await head(`${SITE}/ja/pricing`);
  report(
    "localized pricing target",
    pricing.status === 301 && pricing.location === `${SITE}/ja`,
    `${pricing.status} ${pricing.location ?? ""}`,
  );

  const en = await head(`${SITE}/en`);
  report(
    "/en permanent redirect",
    en.status === 301 && en.location === `${SITE}/`,
    `${en.status} ${en.location ?? ""}`,
  );
}

async function checkSitemap() {
  console.log("\nSitemap sample");
  const sitemapResponse = await fetch(`${SITE}/sitemap.xml`);
  report("sitemap.xml 200", sitemapResponse.status === 200, `${sitemapResponse.status}`);
  if (sitemapResponse.status !== 200) return false;

  const xml = await sitemapResponse.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  report("sitemap has URLs", urls.length > 0, `${urls.length} URLs`);
  if (urls.length === 0) return false;

  const hostMismatch = urls.filter((url) => url !== SITE && !url.startsWith(`${SITE}/`));
  report(
    "sitemap uses the canonical host",
    hostMismatch.length === 0,
    `${hostMismatch.length} URLs on another host${hostMismatch[0] ? `, e.g. ${hostMismatch[0]}` : ""}`,
  );

  let ok = hostMismatch.length === 0;
  for (const url of urls.slice(0, 10)) {
    const response = await fetch(url);
    const html = await response.text();
    const canonical = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(html)?.[1];
    const robots = /<meta[^>]+name="robots"[^>]+content="([^"]+)"/i.exec(html)?.[1] ?? "";
    const canonicalOk = canonical === url;
    const canonicalHostOk = canonical === SITE || (canonical?.startsWith(`${SITE}/`) ?? false);
    const indexable = !robots.toLowerCase().includes("noindex");
    report(
      `sample ${url}`,
      response.status === 200 && canonicalOk && canonicalHostOk && indexable,
      `${response.status} canonical=${canonical ?? "missing"} robots=${robots || "default"}`,
    );
    if (!(response.status === 200 && canonicalOk && canonicalHostOk && indexable)) ok = false;
  }
  return ok;
}

const hostsOk = await checkHosts();
const sitemapOk = await checkSitemap();

console.log("\nNext");
console.log("  1. Fix any WARN above before submitting URLs.");
console.log("  2. Run: npm run indexnow");
console.log("  3. Submit the sitemap in Bing Webmaster Tools if this is a new deployment.");
console.log("  4. Request indexing for seo/priority-urls.txt in Search Console.");

if (!hostsOk || !sitemapOk) process.exitCode = 1;
