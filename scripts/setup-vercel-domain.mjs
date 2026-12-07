/**
 * Adds the production domain to the Vercel project and reports the DNS records
 * you need. Requires VERCEL_TOKEN (a personal access token with project write
 * access) and the project name.
 *
 *   VERCEL_TOKEN=xxx VERCEL_PROJECT=kakurosolver node scripts/setup-vercel-domain.mjs
 */
const TOKEN = process.env.VERCEL_TOKEN;
const PROJECT = process.env.VERCEL_PROJECT;
const TEAM = process.env.VERCEL_TEAM;
const DOMAIN = process.env.DOMAIN ?? "kakurosolver.com";
const WWW = `www.${DOMAIN}`;

if (!TOKEN || !PROJECT) {
  console.error("Set VERCEL_TOKEN and VERCEL_PROJECT first.");
  process.exit(1);
}

const query = TEAM ? `?teamId=${encodeURIComponent(TEAM)}` : "";
const base = "https://api.vercel.com";

async function api(path, init = {}) {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  if (!response.ok) {
    throw new Error(`${response.status} ${path}: ${JSON.stringify(body).slice(0, 400)}`);
  }
  return body;
}

// Find the project id.
const projects = await api(`/v9/projects${TEAM ? `?teamId=${TEAM}` : ""}`);
const project = (projects.projects ?? []).find((p) => p.name === PROJECT);
if (!project) {
  console.error(`Project "${PROJECT}" not found. Available: ${(projects.projects ?? []).map((p) => p.name).join(", ")}`);
  process.exit(1);
}
console.log(`Project: ${project.name} (${project.id})`);

async function addDomain(domain, redirect) {
  try {
    const result = await api(`/v10/projects/${project.id}/domains${query}`, {
      method: "POST",
      body: JSON.stringify({
        name: domain,
        ...(redirect ? { redirect: redirect } : {}),
      }),
    });
    console.log(`\n${domain}: ADDED`);
    console.log(`  verified: ${result.verified}`);
    if (result.verification) console.log(`  verification: ${JSON.stringify(result.verification)}`);
    return result;
  } catch (error) {
    console.log(`\n${domain}: ${error.message}`);
    return null;
  }
}

// Canonical host is www. The apex must redirect to www, not the reverse.
await addDomain(WWW);
await addDomain(DOMAIN, WWW);

// Report the DNS records Vercel wants.
try {
  const config = await api(
    `/v6/domains/${DOMAIN}/config${TEAM ? `?teamId=${TEAM}` : ""}`,
  );
  console.log("\nRecommended DNS records:");
  console.log(`  A     @    76.76.21.21`);
  console.log(`  CNAME www  cname.vercel-dns.com`);
  if (config.misconfigured) {
    console.log("\nCurrent state: MISCONFIGURED");
    console.log(JSON.stringify(config, null, 2).slice(0, 1200));
  } else {
    console.log("\nCurrent state: configured");
  }
} catch (error) {
  console.log(`\nCould not read DNS config yet: ${error.message}`);
}

console.log(`
Next:
  1. In your registrar (Atom.com currently holds the DNS), replace the parking
     records with the A/CNAME values above.
  2. Wait for propagation, then redeploy on Vercel so NEXT_PUBLIC_SITE_URL takes
     effect in canonicals and the sitemap.
  3. Approve the domain in Paddle (Checkout > Checkout configuration >
     Default payment link) — live checkout will not open on an unapproved domain.
`);
