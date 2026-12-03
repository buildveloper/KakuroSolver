import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * IndexNow rejects a submission with 422 when a URL host does not match the
 * host that serves the key file, and ignores URLs that are noindex. The
 * submission script restates the sitemap's path list rather than importing the
 * Next module graph, so these assertions keep the two from drifting.
 */
const root = process.cwd();
const KEY = "bfe740d0826948ae85ce67d8fce55c72";

describe("IndexNow submission", () => {
  it("serves the key file at the site root", () => {
    const path = join(root, "public", `${KEY}.txt`);
    expect(existsSync(path), `missing public/${KEY}.txt`).toBe(true);
    expect(readFileSync(path, "utf8").trim()).toBe(KEY);
  });

  it("lists every static path the sitemap advertises", () => {
    const sitemap = readFileSync(join(root, "src", "app", "sitemap.ts"), "utf8");
    const script = readFileSync(join(root, "scripts", "indexnow.mjs"), "utf8");

    const sitemapPaths = [...sitemap.matchAll(/path:\s*"([^"]*)"/g)].map((m) => m[1]);
    expect(sitemapPaths.length).toBeGreaterThan(5);

    for (const path of sitemapPaths) {
      expect(script, `indexnow.mjs is missing "${path}"`).toContain(`"${path}"`);
    }
  });

  it("never submits a route that robots.ts disallows", () => {
    const robots = readFileSync(join(root, "src", "app", "robots.ts"), "utf8");
    const script = readFileSync(join(root, "scripts", "indexnow.mjs"), "utf8");

    // Every disallowed prefix must also appear in the script's EXCLUDED list.
    const disallowed = [...robots.matchAll(/"([^"*]+)"/g)]
      .map((m) => m[1])
      .filter((value) => value.startsWith("/api") || value.startsWith("/stats") || value.startsWith("/login") || value.startsWith("/signup") || value.startsWith("/puzzle"));

    for (const prefix of disallowed) {
      expect(script, `indexnow.mjs should exclude ${prefix}`).toContain(prefix);
    }
  });
});
