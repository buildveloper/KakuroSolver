import { internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Pre-generates the daily puzzle ahead of time so page loads never wait on
 * generation.
 */
export const generateUpcoming = internalMutation({
  args: {},
  handler: async (ctx) => {
    const results: string[] = [];
    const today = new Date();

    for (let offset = 0; offset < 30; offset++) {
      const date = new Date(today);
      date.setUTCDate(today.getUTCDate() + offset);
      const key = date.toISOString().slice(0, 10);
      const outcome = await ctx.runMutation(internal.daily.ensureDailyPuzzle, {
        dateKey: key,
      });
      if (outcome.created) results.push(key);
    }

    return { created: results.length, dates: results };
  },
});
