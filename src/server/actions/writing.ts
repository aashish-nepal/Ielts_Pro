"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { aiProvider, AIUnavailableError } from "@/services/ai";
import { checkAIQuota, recordAIUsage } from "@/lib/ai-usage";
import { awardXp, recordDailyActivity, XP_REWARDS } from "@/lib/gamification";
import { checkAchievements } from "@/lib/achievements";
import { createNotification } from "@/lib/notifications";
import type { ActionResult } from "./auth";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("You must be logged in.");
  return session.user.id;
}

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

async function runEvaluation(submissionId: string, userId: string) {
  const submission = await prisma.writingSubmission.findFirstOrThrow({
    where: { id: submissionId, userId },
    include: { prompt: true },
  });

  const { result, inputTokens, outputTokens, model } = await aiProvider.evaluateWriting({
    taskType: submission.prompt.type,
    promptText: submission.prompt.prompt,
    essay: submission.content,
    minWords: submission.prompt.minWords,
  });

  await prisma.writingEvaluation.create({
    data: {
      submissionId,
      taskResponseScore: result.taskResponseScore,
      coherenceScore: result.coherenceScore,
      lexicalScore: result.lexicalScore,
      grammarScore: result.grammarScore,
      overallBand: result.overallBand,
      strengths: result.strengths,
      weaknesses: result.weaknesses,
      feedback: {
        paragraphFeedback: result.paragraphFeedback,
        sentenceCorrections: result.sentenceCorrections,
        improvementChallenges: result.improvementChallenges,
      },
      aiModel: model,
    },
  });

  await recordAIUsage({
    userId,
    feature: "WRITING_EVALUATION",
    model,
    inputTokens,
    outputTokens,
    success: true,
  });

  await prisma.profile.update({
    where: { userId },
    data: { currentBandWriting: result.overallBand },
  });

  await awardXp(userId, XP_REWARDS.WRITING_EVALUATED, "WRITING_EVALUATED");
  await recordDailyActivity(userId);
  await checkAchievements(userId);

  await createNotification(
    userId,
    "TEST_RESULT",
    "Your writing feedback is ready",
    `${submission.prompt.title}: estimated band ${result.overallBand.toFixed(1)}.`,
  );
}

export async function submitWriting(
  promptId: string,
  content: string,
  timeSpentSecs: number,
): Promise<ActionResult & { submissionId?: string }> {
  const userId = await requireUserId();

  const quota = await checkAIQuota(userId, "WRITING_EVALUATION");
  if (!quota.allowed) {
    return {
      ok: false,
      error: "You've used your free AI writing evaluations this month. Upgrade to Pro for unlimited feedback.",
    };
  }

  const submission = await prisma.writingSubmission.create({
    data: { userId, promptId, content, wordCount: countWords(content), timeSpentSecs },
  });

  try {
    await runEvaluation(submission.id, userId);
  } catch (error) {
    if (!(error instanceof AIUnavailableError)) throw error;
    await recordAIUsage({
      userId,
      feature: "WRITING_EVALUATION",
      model: process.env.AI_WRITING_MODEL ?? "claude-opus-5",
      inputTokens: 0,
      outputTokens: 0,
      success: false,
    });
  }

  revalidatePath("/dashboard");
  return { ok: true, submissionId: submission.id };
}

export async function retryWritingEvaluation(submissionId: string): Promise<ActionResult> {
  const userId = await requireUserId();

  const quota = await checkAIQuota(userId, "WRITING_EVALUATION");
  if (!quota.allowed) {
    return { ok: false, error: "You've used your free AI writing evaluations this month." };
  }

  try {
    await runEvaluation(submissionId, userId);
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return { ok: false, error: "We couldn't evaluate your response right now. Please try again." };
    }
    throw error;
  }

  revalidatePath(`/practice/writing/feedback/${submissionId}`);
  return { ok: true };
}

export async function submitRewriteChallenge(input: {
  weakness: string;
  originalText: string;
  instruction: string;
  studentRevision: string;
}): Promise<
  ActionResult & { feedback?: string; isImprovement?: boolean; suggestedVersion?: string }
> {
  const userId = await requireUserId();

  const quota = await checkAIQuota(userId, "WRITING_EVALUATION");
  if (!quota.allowed) {
    return { ok: false, error: "You've used your free AI evaluations this month." };
  }

  try {
    const { result, inputTokens, outputTokens, model } = await aiProvider.evaluateRewrite(input);
    await recordAIUsage({
      userId,
      feature: "WRITING_EVALUATION",
      model,
      inputTokens,
      outputTokens,
      success: true,
    });
    return {
      ok: true,
      feedback: result.feedback,
      isImprovement: result.isImprovement,
      suggestedVersion: result.suggestedVersion,
    };
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return { ok: false, error: "We couldn't evaluate your revision right now. Please try again." };
    }
    throw error;
  }
}
