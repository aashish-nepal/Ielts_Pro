"use server";

import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { aiProvider, AIUnavailableError, type ChatMessage } from "@/services/ai";
import { checkAIQuota, recordAIUsage } from "@/lib/ai-usage";
import type { ActionResult } from "./auth";

export async function askCoach(
  messages: ChatMessage[],
): Promise<ActionResult & { reply?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };
  const userId = session.user.id;

  const quota = await checkAIQuota(userId, "COACH_CHAT");
  if (!quota.allowed) {
    return {
      ok: false,
      error: "You've used your free coach messages this month. Upgrade to Pro for unlimited coaching.",
    };
  }

  const profile = await prisma.profile.findUnique({ where: { userId } });

  try {
    const { result, inputTokens, outputTokens, model } = await aiProvider.chatWithCoach({
      messages,
      context: {
        targetBand: profile?.targetBand ?? null,
        currentBand: profile?.currentBand ?? null,
        skillScores: {
          listening: profile?.currentBandListening ?? null,
          reading: profile?.currentBandReading ?? null,
          writing: profile?.currentBandWriting ?? null,
          speaking: profile?.currentBandSpeaking ?? null,
        },
        weakestSkill: profile?.biggestWeakness ?? null,
        examDate: profile?.examDate?.toISOString().split("T")[0] ?? null,
      },
    });

    await recordAIUsage({
      userId,
      feature: "COACH_CHAT",
      model,
      inputTokens,
      outputTokens,
      success: true,
    });

    return { ok: true, reply: result };
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return { ok: false, error: "The coach is unavailable right now. Please try again." };
    }
    throw error;
  }
}
