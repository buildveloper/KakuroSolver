import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Resolve an extensionless relative specifier to the .ts or .tsx file that
 * exists next to it. Only used by build-time scripts, never at runtime.
 */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
    const base = new URL(specifier, context.parentURL);
    for (const candidate of [`${base.href}.ts`, `${base.href}.tsx`, `${base.href}/index.ts`]) {
      const path = fileURLToPath(candidate);
      if (existsSync(path)) return nextResolve(candidate, context);
    }
  }
  return nextResolve(specifier, context);
}
