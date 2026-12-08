import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (...parts: string[]) => readFileSync(join(root, ...parts), "utf8");

describe("redirects and canonical host", () => {
  it("sends localized pricing directly to the locale home, without a trailing slash", () => {
    const proxy = read("src", "proxy.ts");
    expect(proxy).toContain('const target = page === "pricing" ? keep || "/" : `${keep}/terms`;');
    expect(proxy).not.toContain('page === "pricing" ? `${keep}/`');
  });

  it("makes /en and /en/* permanent 301s to the unprefixed path", () => {
    const proxy = read("src", "proxy.ts");
    expect(proxy).toContain('pathname === "/en" || pathname.startsWith("/en/")');
    expect(proxy).toContain('url.pathname = pathname === "/en" ? "/" : pathname.slice(3) || "/";');
    expect(proxy).toContain("NextResponse.redirect(url, 301)");
  });

  it("sets up www as the canonical domain and the apex as the redirect", () => {
    const script = read("scripts", "setup-vercel-domain.mjs");
    expect(script).toContain("await addDomain(WWW);");
    expect(script).toContain("await addDomain(DOMAIN, WWW);");
    expect(script).not.toContain("await addDomain(WWW, `${DOMAIN}`);");
  });

  it("gives the five noindex utility routes a self-canonical", () => {
    const files = [
      ["src", "app", "[locale]", "login", "page.tsx"],
      ["src", "app", "[locale]", "signup", "page.tsx"],
      ["src", "app", "[locale]", "stats", "page.tsx"],
      ["src", "app", "[locale]", "admin", "page.tsx"],
      ["src", "app", "[locale]", "puzzle", "[code]", "page.tsx"],
    ];
    for (const parts of files) {
      const source = read(...parts);
      expect(source, parts.join("/")).toContain("canonicalOnly(");
      expect(source, parts.join("/")).toContain("alternates:");
    }
  });

  it("permanently redirects the bare apex host to https://www", () => {
    const config = read("next.config.ts");
    expect(config).toContain('has: [{ type: "host", value: "kakurosolver.com" }]');
    expect(config).toContain('destination: "https://www.kakurosolver.com/:path*"');
    // A 308 is permanent too, but the redirect was specified as 301, and
    // `permanent: true` would silently emit 308.
    expect(config).toContain("statusCode: 301");
  });

  it("never redirects the canonical www host to itself", () => {
    // Next's host matcher ignores the protocol, so a rule matching
    // www.kakurosolver.com also matches a correct https request and redirects
    // it to itself. Measured: https://www.kakurosolver.com/ja returned 308 with
    // Location: https://www.kakurosolver.com/ja. The http->https upgrade for
    // the canonical host has to be the host's job.
    const config = read("next.config.ts");
    expect(config).not.toContain('has: [{ type: "host", value: "www.kakurosolver.com" }]');
  });

  it("does not put noindex or redirecting templates in the sitemap", () => {
    const sitemap = read("src", "app", "sitemap.ts");
    for (const path of ["/login", "/signup", "/stats", "/admin", "/puzzle", "/pricing", "/refunds"]) {
      expect(sitemap).not.toContain(`"${path}`);
    }
  });
});
