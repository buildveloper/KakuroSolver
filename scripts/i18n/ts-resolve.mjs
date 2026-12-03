/**
 * Node ESM resolve hook so the app's TypeScript modules can be imported from
 * scripts. The app uses bundler-style extensionless imports (`./meta`), which
 * Node's resolver rejects; this maps them to the .ts file that exists.
 *
 * Registered by scRipts that need to read content/articles.
 */
import { register } from "node:module";
import { pathToFileURL } from "node:url";

register(new URL("./ts-resolve-hooks.mjs", import.meta.url));
