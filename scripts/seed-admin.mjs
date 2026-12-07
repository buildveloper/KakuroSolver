/**
 * Creates (or rotates) the owner account on a Convex deployment and reports the
 * password. Run it once per environment:
 *
 *   node scripts/seed-admin.mjs                 # the local dev deployment
 *   node scripts/seed-admin.mjs --prod          # production
 *   node scripts/seed-admin.mjs --password=...  # supply your own
 *
 * The password is generated and hashed here, not on the server: the deployment
 * only stores the finished Scrypt string. Hashing inside the Convex mutation
 * exceeded its 1s execution budget (Lucia's Scrypt is ~0.8s on a cold isolate),
 * and doing it in Node also means the plaintext never reaches Convex logs.
 */

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Scrypt } from "lucia";

const ADMIN_EMAIL = "kakurosolver@gmail.com";
const OUT_FILE = "admin-credentials.txt";

// No 0/O/1/l/I: the password gets read off a screen and typed by hand.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

const args = process.argv.slice(2);
const PROD = args.includes("--prod");
const supplied = args.find((value) => value.startsWith("--password="))?.slice("--password=".length);

function generatePassword(length = 24) {
  const bytes = randomBytes(length);
  let out = "";
  for (const byte of bytes) out += ALPHABET[byte % ALPHABET.length];
  return out;
}

const password = supplied ?? generatePassword();

if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}

console.log(`Seeding ${ADMIN_EMAIL} on the ${PROD ? "PRODUCTION" : "local"} deployment…`);

// Identical to the Password provider's `crypto.hashSecret`, so the normal
// sign-in flow verifies against it without any special-casing.
const secretHash = await new Scrypt().hash(password);

const sponsorUrl = process.env.NEXT_PUBLIC_SPONSOR_URL?.trim();
const payload = JSON.stringify({
  secretHash,
  ...(sponsorUrl ? { sponsorUrl } : {}),
});

// Invoking the CLI script with `node` directly, and with `shell: false`, keeps
// the JSON argument intact. Going through `npx` with a shell on Windows strips
// the quotes and the CLI then complains that the payload is not valid JSON5.
const cli = join(process.cwd(), "node_modules", "convex", "bin", "main.js");
const result = spawnSync(
  process.execPath,
  [cli, "run", "adminSeed:seed", payload, ...(PROD ? ["--prod"] : [])],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
);

if (result.status !== 0) {
  console.error("Seed failed.");
  if (result.stdout) process.stderr.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(1);
}

process.stdout.write(result.stdout ?? "");

const target = PROD ? "https://elegant-aardvark-664.convex.cloud" : "http://127.0.0.1:3210";
const lines = [
  "Kakuro Solver — admin credentials",
  "",
  `Email:       ${ADMIN_EMAIL}`,
  `Password:    ${password}`,
  `Deployment:  ${PROD ? "production" : "local"} (${target})`,
  `Generated:   ${new Date().toISOString()}`,
  "",
  "Sign in at /login, then open /admin.",
  "Delete this file once the password is stored somewhere safe.",
];

writeFileSync(join(process.cwd(), OUT_FILE), lines.join("\n") + "\n", { mode: 0o600 });

const masked = `${password.slice(0, 4)}${"•".repeat(password.length - 8)}${password.slice(-4)}`;
console.log(`\nAdmin ready: ${ADMIN_EMAIL}`);
console.log(`Password:    ${masked}`);
console.log(`Saved to:    ${OUT_FILE}`);
