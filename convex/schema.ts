import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles with additional dementia screening data
  userProfiles: defineTable({
    userId: v.id("users"),
    age: v.optional(v.number()),
    language: v.optional(v.string()),
    baselineScore: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Test sessions for cognitive screening
  testSessions: defineTable({
    userId: v.id("users"),
    testType: v.string(), // "memory", "attention", "speech", "puzzle"
    score: v.number(),
    responseTime: v.number(), // in milliseconds
    responses: v.array(v.object({
      question: v.string(),
      userAnswer: v.string(),
      correctAnswer: v.string(),
      isCorrect: v.boolean(),
      timeSpent: v.number(),
    })),
    riskScore: v.optional(v.number()),
    aiAnalysis: v.optional(v.string()),
    completedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_and_date", ["userId", "completedAt"]),

  // Speech analysis data
  speechAnalysis: defineTable({
    userId: v.id("users"),
    sessionId: v.id("testSessions"),
    audioTranscript: v.string(),
    speechPatterns: v.object({
      pauseCount: v.number(),
      averagePauseLength: v.number(),
      wordsPerMinute: v.number(),
      repetitions: v.number(),
      clarity: v.number(), // 0-1 score
    }),
    analysisResult: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_session", ["sessionId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
