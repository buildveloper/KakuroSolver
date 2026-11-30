/**
 * Tells the Convex deployment which JWTs to accept.
 *
 * Convex Auth (this version) signs tokens with the deployment's own
 * CONVEX_SITE_URL as issuer and an audience of "convex", so no secrets are
 * needed here — only the trusted issuer and audience.
 */
export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL,
      applicationID: "convex",
    },
  ],
};
