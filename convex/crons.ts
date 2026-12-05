import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Top up the daily-puzzle buffer every night at 00:05 UTC so a page load never
// waits for generation.
crons.daily(
  "pre-generate daily puzzles",
  { hourUTC: 0, minuteUTC: 5 },
  internal.pregenerate.generateUpcoming,
  { days: 30 },
);

// Top up the practice bank hourly. Generation is CPU-bound, so a small batch
// keeps each run comfortably inside the action budget.
crons.hourly(
  "top up practice puzzles",
  { minuteUTC: 20 },
  internal.practice.generateBank,
  { perDifficulty: 3 },
);

export default crons;
