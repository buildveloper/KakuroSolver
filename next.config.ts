import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["three"],
  },
  /**
   * Host canonicalisation.
   *
   * The apex must land on https+www in a single permanent hop. In production
   * the host itself answers this before the request reaches Next (Vercel issues
   * a 308 for its domain-level redirect, and that status is not configurable
   * from application code), so these rules are the safety net for any
   * environment where the request does arrive here: previews, self-hosting, and
   * a future host.
   *
   * `statusCode: 301` rather than `permanent: true`, which emits a 308.
   */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "kakurosolver.com" }],
        destination: "https://www.kakurosolver.com/:path*",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kakurosolver.com" }],
        destination: "https://www.kakurosolver.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
