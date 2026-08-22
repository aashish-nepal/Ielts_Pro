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

export type SpeakingResponseInput = {
  promptId: string;
  part: "PART_1" | "PART_2" | "PART_3";
  question: string;
  transcript: string;
  audioUrl: string | null;
  durationSecs: number;
};

export async function submitSpeakingSession(
  responses: SpeakingResponseInput[],
): Promise<ActionResult & { sessionId?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };
  const userId = session.user.id;

  const quota = await checkAIQuota(userId, "SPEAKING_EVALUATION");
  if (!quota.allowed) {
    return {
      ok: false,
      error: "You've used your free AI speaking evaluations this month. Upgrade to Pro for unlimited feedback.",
    };
  }

  const speakingSession = await prisma.speakingSession.create({
    data: { userId, responses },
  });

  try {
    const { result, inputTokens, outputTokens, model } = await aiProvider.evaluateSpeaking({
      responses: responses.map((r) => ({ part: r.part, question: r.question, transcript: r.transcript })),
    });

    await prisma.speakingEvaluation.create({
      data: {
        sessionId: speakingSession.id,
        fluencyScore: result.fluencyScore,
        lexicalScore: result.lexicalScore,
        grammarScore: result.grammarScore,
        pronunciationScore: result.pronunciationScore,
        overallBand: result.overallBand,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        feedback: {
          fluencyNotes: result.fluencyNotes,
          vocabularyNotes: result.vocabularyNotes,
          grammarCorrections: result.grammarCorrections,
          pronunciationNotes: result.pronunciationNotes,
          modelAnswer: result.modelAnswer,
        },
        aiModel: model,
      },
    });

    await recordAIUsage({
      userId,
      feature: "SPEAKING_EVALUATION",
      model,
      inputTokens,
      outputTokens,
      success: true,
    });

    await prisma.profile.update({
      where: { userId },
      data: { currentBandSpeaking: result.overallBand },
    });

    await awardXp(userId, XP_REWARDS.SPEAKING_EVALUATED, "SPEAKING_EVALUATED");
    await recordDailyActivity(userId);
    await checkAchievements(userId);

    await createNotification(
      userId,
      "TEST_RESULT",
      "Your speaking feedback is ready",
      `Speaking test: estimated band ${result.overallBand.toFixed(1)}.`,
    );
  } catch (error) {
    if (!(error instanceof AIUnavailableError)) throw error;
    await recordAIUsage({
      userId,
      feature: "SPEAKING_EVALUATION",
      model: process.env.AI_SPEAKING_MODEL ?? "claude-opus-5",
      inputTokens: 0,
      outputTokens: 0,
      success: false,
    });
  }

  revalidatePath("/dashboard");
  return { ok: true, sessionId: speakingSession.id };
}

export async function retrySpeakingEvaluation(sessionId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };
  const userId = session.user.id;

  const quota = await checkAIQuota(userId, "SPEAKING_EVALUATION");
  if (!quota.allowed) {
    return { ok: false, error: "You've used your free AI speaking evaluations this month." };
  }

  const speakingSession = await prisma.speakingSession.findFirstOrThrow({
    where: { id: sessionId, userId },
  });
  const responses = speakingSession.responses as unknown as SpeakingResponseInput[];

  try {
    const { result, inputTokens, outputTokens, model } = await aiProvider.evaluateSpeaking({
      responses: responses.map((r) => ({ part: r.part, question: r.question, transcript: r.transcript })),
    });

    await prisma.speakingEvaluation.create({
      data: {
        sessionId,
        fluencyScore: result.fluencyScore,
        lexicalScore: result.lexicalScore,
        grammarScore: result.grammarScore,
        pronunciationScore: result.pronunciationScore,
        overallBand: result.overallBand,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        feedback: {
          fluencyNotes: result.fluencyNotes,
          vocabularyNotes: result.vocabularyNotes,
          grammarCorrections: result.grammarCorrections,
          pronunciationNotes: result.pronunciationNotes,
          modelAnswer: result.modelAnswer,
        },
        aiModel: model,
      },
    });

    await recordAIUsage({
      userId,
      feature: "SPEAKING_EVALUATION",
      model,
      inputTokens,
      outputTokens,
      success: true,
    });
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return { ok: false, error: "We couldn't evaluate your responses right now. Please try again." };
    }
    throw error;
  }

  revalidatePath(`/practice/speaking/results/${sessionId}`);
  return { ok: true };
}
