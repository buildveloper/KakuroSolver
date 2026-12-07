import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/auth/",
          // Locale-prefixed variants of the private routes. The bare paths alone
          // do not match /ja/stats, so both forms are listed.
          "/stats",
          "/login",
          "/signup",
          "/admin",
          "/puzzle/",
          "/*/stats",
          "/*/login",
          "/*/signup",
          "/*/admin",
          "/*/puzzle/",
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
