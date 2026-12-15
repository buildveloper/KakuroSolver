import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const cellValidator = v.object({
  kind: v.union(v.literal("white"), v.literal("black")),
  across: v.optional(v.union(v.number(), v.null())),
  down: v.optional(v.union(v.number(), v.null())),
  value: v.optional(v.union(v.number(), v.null())),
});

const gridValidator = v.object({
  width: v.number(),
  height: v.number(),
  cells: v.array(cellValidator),
});

const difficultyValidator = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard"),
  v.literal("expert"),
);

export default defineSchema({
  ...authTables,

  appUsers: defineTable({
    authUserId: v.string(),
    handle: v.string(),
    displayName: v.optional(v.string()),
    role: v.union(v.literal("user"), v.literal("admin")),
    recoveryCodeHash: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_auth_user", ["authUserId"])
    .index("by_handle", ["handle"]),

  profiles: defineTable({
    authUserId: v.string(),
    handle: v.string(),
    publicOptIn: v.boolean(),
    bio: v.optional(v.string()),
    badges: v.array(v.string()),
  }).index("by_auth_user", ["authUserId"]),

  puzzles: defineTable({
    ownerId: v.optional(v.string()),
    visibility: v.union(v.literal("private"), v.literal("shared"), v.literal("public")),
    grid: gridValidator,
    solution: v.optional(gridValidator),
    difficulty: difficultyValidator,
    width: v.number(),
    height: v.number(),
    shareCode: v.string(),
    title: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_share", ["shareCode"])
    .index("by_owner", ["ownerId"]),

  saves: defineTable({
    ownerKey: v.string(),
    puzzleId: v.optional(v.id("puzzles")),
    grid: gridValidator,
    stepIndex: v.number(),
    title: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_owner", ["ownerKey", "updatedAt"]),

  solves: defineTable({
    ownerKey: v.string(),
    mode: v.union(v.literal("custom"), v.literal("daily"), v.literal("practice")),
    dateKey: v.optional(v.string()),
    difficulty: difficultyValidator,
    width: v.number(),
    height: v.number(),
    seconds: v.number(),
    steps: v.number(),
    hintsUsed: v.number(),
    aiUsed: v.number(),
    verified: v.boolean(),
    solvedAt: v.number(),
  })
    .index("by_owner", ["ownerKey", "solvedAt"])
    .index("by_difficulty_time", ["difficulty", "seconds"])
    .index("by_date_time", ["dateKey", "seconds"]),

  userStats: defineTable({
    ownerKey: v.string(),
    solved: v.number(),
    totalSeconds: v.number(),
    bestSeconds: v.number(),
    streakCurrent: v.number(),
    streakBest: v.number(),
    lastSolvedDate: v.optional(v.string()),
    easy: v.number(),
    medium: v.number(),
    hard: v.number(),
    expert: v.number(),
    hints: v.number(),
    aiCalls: v.number(),
    rating: v.optional(v.number()),
    ratingPeak: v.optional(v.number()),
    ratedCount: v.optional(v.number()),
  }).index("by_owner", ["ownerKey"]),

  dailyPuzzles: defineTable({
    dateKey: v.string(),
    grid: gridValidator,
    solution: gridValidator,
    difficulty: difficultyValidator,
    createdAt: v.number(),
  }).index("by_date", ["dateKey"]),

  dailyResults: defineTable({
    dateKey: v.string(),
    ownerKey: v.string(),
    displayName: v.string(),
    seconds: v.number(),
    steps: v.number(),
    createdAt: v.number(),
  })
    .index("by_date_time", ["dateKey", "seconds"])
    .index("by_owner_date", ["ownerKey", "dateKey"]),

  achievements: defineTable({
    ownerKey: v.string(),
    code: v.string(),
    unlockedAt: v.number(),
  })
    .index("by_owner", ["ownerKey"])
    .index("by_owner_code", ["ownerKey", "code"]),

  worldProfiles: defineTable({
    ownerKey: v.string(),
    totalPoints: v.number(),
    scoredSolves: v.number(),
    dailyStreakCurrent: v.number(),
    dailyStreakBest: v.number(),
    lastDailyDateKey: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_owner", ["ownerKey"]),

  worldAwards: defineTable({
    ownerKey: v.string(),
    sourceType: v.union(
      v.literal("daily"),
      v.literal("custom"),
      v.literal("practice"),
      v.literal("legacy"),
    ),
    sourceKey: v.string(),
    difficulty: difficultyValidator,
    points: v.number(),
    breakdown: v.object({
      base: v.number(),
      size: v.number(),
      subtotal: v.number(),
      speed: v.number(),
      noHint: v.number(),
      daily: v.number(),
      streak: v.number(),
      total: v.number(),
    }),
    dailyStreakAfter: v.number(),
    createdAt: v.number(),
  })
    .index("by_owner_source", ["ownerKey", "sourceType", "sourceKey"])
    .index("by_owner_created", ["ownerKey", "createdAt"]),

  aiUsage: defineTable({
    ownerKey: v.string(),
    dayKey: v.string(),
    monthKey: v.string(),
    dayCount: v.number(),
    monthCount: v.number(),
    minuteWindowStart: v.optional(v.number()),
    minuteCount: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_owner", ["ownerKey"])
    .index("by_owner_day", ["ownerKey", "dayKey"]),

  practicePuzzles: defineTable({
    difficulty: difficultyValidator,
    grid: gridValidator,
    solution: gridValidator,
    rating: v.number(),
    seed: v.string(),
    createdAt: v.number(),
  }).index("by_difficulty", ["difficulty"]),

  practiceAttempts: defineTable({
    ownerKey: v.string(),
    puzzleId: v.id("practicePuzzles"),
    solved: v.boolean(),
    seconds: v.number(),
    ratingDelta: v.number(),
    createdAt: v.number(),
  })
    .index("by_owner_puzzle", ["ownerKey", "puzzleId"])
    .index("by_owner", ["ownerKey"]),

  aiCache: defineTable({
    hash: v.string(),
    kind: v.string(),
    locale: v.string(),
    payload: v.string(),
    hits: v.number(),
    createdAt: v.number(),
  }).index("by_hash", ["hash"]),

  aiFeedback: defineTable({
    ownerKey: v.optional(v.string()),
    kind: v.string(),
    ref: v.string(),
    vote: v.union(v.literal("up"), v.literal("down")),
    comment: v.optional(v.string()),
    locale: v.string(),
    createdAt: v.number(),
  })
    .index("by_kind_vote", ["kind", "vote"])
    .index("by_owner", ["ownerKey"]),

  siteFeedback: defineTable({
    ownerKey: v.optional(v.string()),
    kind: v.union(
      v.literal("bug"),
      v.literal("idea"),
      v.literal("content"),
      v.literal("other"),
    ),
    message: v.string(),
    email: v.optional(v.string()),
    page: v.string(),
    locale: v.string(),
    status: v.union(v.literal("new"), v.literal("read"), v.literal("closed")),
    createdAt: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_owner_created", ["ownerKey", "createdAt"]),

  articles: defineTable({
    slug: v.string(),
    locale: v.string(),
    cluster: v.string(),
    pillarSlug: v.optional(v.string()),
    title: v.string(),
    description: v.string(),
    body: v.string(),
    minutes: v.number(),
    faq: v.array(v.object({ question: v.string(), answer: v.string() })),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_slug_locale", ["slug", "locale"])
    .index("by_cluster", ["cluster"])
    .index("by_locale", ["locale"]),

  usageEvents: defineTable({
    kind: v.string(),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_kind", ["kind", "createdAt"]),

  periodScores: defineTable({
    periodKey: v.string(),
    ownerKey: v.string(),
    displayName: v.string(),
    solved: v.number(),
    bestSeconds: v.number(),
  })
    .index("by_period_solved", ["periodKey", "solved"])
    .index("by_owner_period", ["ownerKey", "periodKey"]),

  affiliateLinks: defineTable({
    code: v.string(),
    label: v.string(),
    url: v.string(),
    placement: v.union(
      v.literal("sponsor"),
      v.literal("article"),
      v.literal("featured"),
      v.literal("other"),
    ),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_created", ["createdAt"]),

  affiliateClicks: defineTable({
    code: v.string(),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
    referrer: v.optional(v.string()),
    country: v.optional(v.string()),
    dayKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_code_created", ["code", "createdAt"])
    .index("by_created", ["createdAt"])
    .index("by_day", ["dayKey"]),

  leads: defineTable({
    email: v.string(),
    source: v.union(
      v.literal("footer"),
      v.literal("feedback"),
      v.literal("sponsor"),
    ),
    locale: v.optional(v.string()),
    path: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_created", ["createdAt"]),

  placements: defineTable({
    name: v.string(),
    kind: v.union(
      v.literal("sponsor"),
      v.literal("featured"),
      v.literal("newsletter"),
      v.literal("other"),
    ),
    slot: v.string(),
    linkCode: v.optional(v.string()),
    status: v.union(v.literal("draft"), v.literal("live"), v.literal("ended")),
    monthlyCents: v.optional(v.number()),
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_status", ["status"]),
});
