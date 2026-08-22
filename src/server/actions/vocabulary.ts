"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { nextReviewState, type ReviewQuality } from "@/lib/spaced-repetition";
import { awardXp, recordDailyActivity, XP_REWARDS } from "@/lib/gamification";
import { checkAchievements } from "@/lib/achievements";
import type { ActionResult } from "./auth";

export async function reviewVocabularyWord(
  wordId: string,
  quality: ReviewQuality,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };
  const userId = session.user.id;

  const existing = await prisma.vocabularyProgress.findUnique({
    where: { userId_wordId: { userId, wordId } },
  });

  const { masteryPercent, nextReviewAt } = nextReviewState(
    existing?.masteryPercent ?? 0,
    quality,
  );

  await prisma.vocabularyProgress.upsert({
    where: { userId_wordId: { userId, wordId } },
    create: {
      userId,
      wordId,
      masteryPercent,
      reviewCount: 1,
      lastReviewedAt: new Date(),
      nextReviewAt,
    },
    update: {
      masteryPercent,
      reviewCount: { increment: 1 },
      lastReviewedAt: new Date(),
      nextReviewAt,
    },
  });

  await awardXp(userId, XP_REWARDS.STUDY_TASK_COMPLETED, "VOCABULARY_REVIEWED");
  await recordDailyActivity(userId);
  await checkAchievements(userId);

  revalidatePath("/vocabulary");
  return { ok: true };
}
