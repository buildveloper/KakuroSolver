import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

/**
 * The single owner of the business dashboard.
 *
 * Read from the deployment environment so the address is not baked into the
 * bundle, with the known account as the default.
 *
 * The comparison is against the `users` row reached through the *verified*
 * session id — `getAuthUserId` derives it from the signed JWT `sub` claim — and
 * never against `appUsers.role`, which is a row in our own table that anything
 * with write access could patch.
 *
 * Note that `getUserIdentity().email` is always undefined here: Convex Auth's
 * token payload is only `{ sub }` (see implementation/tokens.js), so the email
 * has to be read from the database rather than from the identity object.
 */
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "kakurosolver@gmail.com")
  .trim()
  .toLowerCase();

export function adminEmail(): string {
  return ADMIN_EMAIL;
}

export interface AdminIdentity {
  authUserId: string;
  email: string;
}

/** The verified account email behind this request, or null. */
export async function currentEmail(
  ctx: QueryCtx | MutationCtx,
): Promise<{ authUserId: string; email: string } | null> {
  const authUserId = await getAuthUserId(ctx);
  if (!authUserId) return null;

  const user = await ctx.db.get("users", authUserId as Id<"users">);
  const email = user?.email?.trim().toLowerCase();
  if (!email) return null;

  return { authUserId, email };
}

/**
 * Throws unless the caller is the admin. Every read and write in
 * `convex/admin.ts` goes through this.
 */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
): Promise<AdminIdentity> {
  const account = await currentEmail(ctx);
  if (!account || account.email !== ADMIN_EMAIL) throw new Error("FORBIDDEN");
  return account;
}

/** Non-throwing variant, used by `whoami` so the page can render a gate. */
export async function isAdmin(ctx: QueryCtx): Promise<boolean> {
  const account = await currentEmail(ctx);
  return account?.email === ADMIN_EMAIL;
}

/**
 * Keeps `appUsers.role` honest after a successful admin call so the header can
 * show the Admin link without duplicating the email comparison in the client.
 * Best-effort: a missing row is not an error for the caller.
 */
export async function syncAdminRole(ctx: MutationCtx, authUserId: string) {
  const user = await ctx.db
    .query("appUsers")
    .withIndex("by_auth_user", (q) => q.eq("authUserId", authUserId))
    .unique();
  if (user && user.role !== "admin") {
    await ctx.db.patch("appUsers", user._id, { role: "admin" });
  }
}
