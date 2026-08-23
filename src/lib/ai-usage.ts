import { startOfMonth } from "date-fns";
import { prisma } from "@/server/db/client";
import { freeTierLimits } from "@/config/pricing";
import type { AIFeature } from "@prisma/client";

/** USD per million tokens. Approximate — for internal cost visibility only. */
const PRICING_PER_MILLION_TOKENS: Record<string, { input: number; output: number }> = {
  "claude-opus-5": { input: 5, output: 25 },
  "claude-sonnet-5": { input: 3, output: 15 },
  "claude-haiku-4-5": { input: 1, output: 5 },
  // Free tier — update if the account moves to Gemini's paid pricing.
  "gemini-3.6-flash": { input: 0, output: 0 },
};

const MONTHLY_LIMIT_BY_FEATURE: Partial<Record<AIFeature, number>> = {
  WRITING_EVALUATION: freeTierLimits.writingEvaluationsPerMonth,
  SPEAKING_EVALUATION: freeTierLimits.speakingEvaluationsPerMonth,
  COACH_CHAT: freeTierLimits.coachMessagesPerMonth,
};

export async function checkAIQuota(
  userId: string,
  feature: AIFeature,
): Promise<{ allowed: boolean; remaining: number | null }> {
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (subscription?.plan === "PRO" && subscription.status === "ACTIVE") {
    return { allowed: true, remaining: null };
  }

  const limit = MONTHLY_LIMIT_BY_FEATURE[feature];
  if (limit === undefined) return { allowed: true, remaining: null };

  const usedThisMonth = await prisma.aIUsage.count({
    where: { userId, feature, success: true, createdAt: { gte: startOfMonth(new Date()) } },
  });

  const remaining = Math.max(0, limit - usedThisMonth);
  return { allowed: remaining > 0, remaining };
}

export async function recordAIUsage(params: {
  userId: string;
  feature: AIFeature;
  model: string;
  inputTokens: number;
  outputTokens: number;
  success: boolean;
}) {
  const pricing = PRICING_PER_MILLION_TOKENS[params.model];
  const costCents = pricing
    ? Math.round(
        ((params.inputTokens * pricing.input + params.outputTokens * pricing.output) / 1_000_000) *
          100,
      )
    : null;

  await prisma.aIUsage.create({
    data: {
      userId: params.userId,
      feature: params.feature,
      model: params.model,
      inputTokens: params.inputTokens,
      outputTokens: params.outputTokens,
      costCents: costCents ?? undefined,
      success: params.success,
    },
  });
}
