/**
 * Generates the RS256 key pair Convex Auth needs, and prints the exact
 * commands to install them on a deployment.
 *
 *   node scripts/generate-auth-keys.mjs
 */
import { generateKeyPair, exportPKCS8, exportJWK } from "jose";

const { privateKey, publicKey } = await generateKeyPair("RS256", {
  extractable: true,
});

const privatePkcs8 = await exportPKCS8(privateKey);
const publicJwk = await exportJWK(publicKey);

const jwks = JSON.stringify({ keys: [{ use: "sig", ...publicJwk }] });

console.log("=== JWT_PRIVATE_KEY (set as a single-line value) ===\n");
console.log(privatePkcs8);
console.log("\n=== JWKS ===\n");
console.log(jwks);
console.log(`
Set them with:

  npx convex env set --prod JWT_PRIVATE_KEY "$(cat jwt_private_key.txt)"
  npx convex env set --prod JWKS '${jwks}'

Or paste the values in the Convex dashboard under Settings > Environment Variables.
`);
