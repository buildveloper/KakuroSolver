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
   * Host canonicalisation: the bare apex lands on https+www in one permanent
   * hop.
   *
   * Only the apex rule exists. A rule for `www.kakurosolver.com` cannot be
   * written safely here: Next's host matcher ignores the protocol, so it also
   * matches an already-correct https request and redirects it to itself —
   * measured as a 308 loop on https://www.kakurosolver.com/ja. The http→https
   * upgrade for the canonical host is the host's job, not the app's.
   *
   * In production the host answers the apex redirect first and its 308 cannot
   * be changed from application code, so this is the safety net for previews
   * and self-hosting.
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
