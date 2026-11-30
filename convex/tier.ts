import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { isPremium } from "./users";

export const tierForOwner = internalMutation({
  args: { ownerKey: v.string() },
  handler: async (ctx, args): Promise<"free" | "premium"> => {
    if (args.ownerKey.startsWith("guest:")) return "free";
    return (await isPremium(ctx, args.ownerKey)) ? "premium" : "free";
  },
});
