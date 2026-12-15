/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as adminGate from "../adminGate.js";
import type * as adminSeed from "../adminSeed.js";
import type * as ai from "../ai.js";
import type * as articles from "../articles.js";
import type * as auditPuzzles from "../auditPuzzles.js";
import type * as auth from "../auth.js";
import type * as crons from "../crons.js";
import type * as daily from "../daily.js";
import type * as feedback from "../feedback.js";
import type * as gamification from "../gamification.js";
import type * as gamificationBackfill from "../gamificationBackfill.js";
import type * as gamificationCore from "../gamificationCore.js";
import type * as http from "../http.js";
import type * as practice from "../practice.js";
import type * as pregenerate from "../pregenerate.js";
import type * as stats from "../stats.js";
import type * as tracking from "../tracking.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  adminGate: typeof adminGate;
  adminSeed: typeof adminSeed;
  ai: typeof ai;
  articles: typeof articles;
  auditPuzzles: typeof auditPuzzles;
  auth: typeof auth;
  crons: typeof crons;
  daily: typeof daily;
  feedback: typeof feedback;
  gamification: typeof gamification;
  gamificationBackfill: typeof gamificationBackfill;
  gamificationCore: typeof gamificationCore;
  http: typeof http;
  practice: typeof practice;
  pregenerate: typeof pregenerate;
  stats: typeof stats;
  tracking: typeof tracking;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
