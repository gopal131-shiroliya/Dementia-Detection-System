import { mutation, action, query, internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api, internal } from "./_generated/api";

// Submit a cognitive test session
export const submitTestSession = mutation({
  args: {
    testType: v.string(),
    score: v.number(),
    responseTime: v.number(),
    responses: v.array(v.object({
      question: v.string(),
      userAnswer: v.string(),
      correctAnswer: v.string(),
      isCorrect: v.boolean(),
      timeSpent: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const sessionId = await ctx.db.insert("testSessions", {
      userId,
      ...args,
      completedAt: Date.now(),
    });

    // Schedule AI analysis
    await ctx.scheduler.runAfter(0, api.tests.analyzeTestSession, {
      sessionId,
    });

    return sessionId;
  },
});

// AI analysis of test session
export const analyzeTestSession = action({
  args: {
    sessionId: v.id("testSessions"),
  },
  handler: async (ctx, args) => {
    const session = await ctx.runQuery(internal.tests.getTestSession, {
      sessionId: args.sessionId,
    });

    if (!session) return;

    // Analyze test performance using AI
    const analysisPrompt = `
    Analyze this cognitive test session for potential dementia indicators:
    
    Test Type: ${session.testType}
    Score: ${session.score}%
    Response Time: ${session.responseTime}ms
    
    Responses:
    ${session.responses.map((r: any, i: number) => 
      `${i + 1}. Q: ${r.question}
      User Answer: ${r.userAnswer}
      Correct: ${r.isCorrect}
      Time: ${r.timeSpent}ms`
    ).join('\n')}
    
    Please provide:
    1. Risk assessment (Low/Medium/High)
    2. Key indicators observed
    3. Recommendations for follow-up
    4. Risk score (0-100)
    
    Keep the analysis professional and suitable for healthcare screening.
    `;

    try {
      const openai = await import("openai");
      const client = new openai.default({
        baseURL: process.env.CONVEX_OPENAI_BASE_URL,
        apiKey: process.env.CONVEX_OPENAI_API_KEY,
      });

      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: analysisPrompt }],
        temperature: 0.3,
      });

      const analysis = response.choices[0].message.content || "";
      
      // Extract risk score from analysis
      const riskScoreMatch = analysis.match(/risk score[:\s]*(\d+)/i);
      const riskScore = riskScoreMatch ? parseInt(riskScoreMatch[1]) : 50;

      await ctx.runMutation(internal.tests.updateTestAnalysis, {
        sessionId: args.sessionId,
        aiAnalysis: analysis,
        riskScore,
      });

    } catch (error) {
      console.error("AI analysis failed:", error);
    }
  },
});

// Internal query to get test session
export const getTestSession = internalQuery({
  args: { sessionId: v.id("testSessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

// Internal mutation to update test analysis
export const updateTestAnalysis = internalMutation({
  args: {
    sessionId: v.id("testSessions"),
    aiAnalysis: v.string(),
    riskScore: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, {
      aiAnalysis: args.aiAnalysis,
      riskScore: args.riskScore,
    });
  },
});

// Get latest risk assessment
export const getLatestRiskAssessment = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const latestSession = await ctx.db
      .query("testSessions")
      .withIndex("by_user_and_date", (q: any) => q.eq("userId", userId))
      .order("desc")
      .first();

    return latestSession;
  },
});
