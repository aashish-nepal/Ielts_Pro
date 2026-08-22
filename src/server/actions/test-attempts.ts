"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { isResponseCorrect } from "@/lib/scoring";
import { listeningBand, readingBand } from "@/lib/band-calculator";
import { awardXp, recordDailyActivity, XP_REWARDS } from "@/lib/gamification";
import { checkAchievements } from "@/lib/achievements";
import { createNotification } from "@/lib/notifications";
import type { ActionResult } from "./auth";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("You must be logged in.");
  return session.user.id;
}

export async function startAttempt(testId: string) {
  const userId = await requireUserId();

  const existing = await prisma.testAttempt.findFirst({
    where: { userId, testId, status: "IN_PROGRESS" },
  });
  if (existing) return existing.id;

  const attempt = await prisma.testAttempt.create({
    data: { userId, testId, status: "IN_PROGRESS" },
  });
  return attempt.id;
}

export async function saveAnswer(
  attemptId: string,
  questionId: string,
  response: string,
  isFlagged = false,
): Promise<ActionResult> {
  const userId = await requireUserId();

  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId, status: "IN_PROGRESS" },
  });
  if (!attempt) return { ok: false, error: "This attempt is no longer active." };

  await prisma.questionAttempt.upsert({
    where: { testAttemptId_questionId: { testAttemptId: attemptId, questionId } },
    create: { testAttemptId: attemptId, questionId, response: { value: response }, isFlagged },
    update: { response: { value: response }, isFlagged },
  });

  return { ok: true };
}

export async function submitAttempt(attemptId: string): Promise<ActionResult & { attemptId?: string }> {
  const userId = await requireUserId();

  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      test: { include: { sections: true } },
      questionAttempts: {
        include: { question: { include: { options: true } } },
      },
    },
  });
  if (!attempt) return { ok: false, error: "Attempt not found." };
  if (attempt.status !== "IN_PROGRESS") return { ok: true, attemptId };

  let correctCount = 0;
  for (const qa of attempt.questionAttempts) {
    const correct = isResponseCorrect(
      qa.question.correctAnswer,
      qa.response,
      qa.question.options.length > 0,
    );
    if (correct) correctCount++;
    await prisma.questionAttempt.update({
      where: { id: qa.id },
      data: { isCorrect: correct },
    });
  }

  const skill = attempt.test.sections[0]?.skill;
  const ieltsModule = attempt.test.module ?? "ACADEMIC";
  const estimatedBand =
    skill === "LISTENING"
      ? listeningBand(correctCount)
      : skill === "READING"
        ? readingBand(correctCount, ieltsModule)
        : null;

  await prisma.testAttempt.update({
    where: { id: attemptId },
    data: {
      status: "EVALUATED",
      submittedAt: new Date(),
      rawScore: correctCount,
      estimatedBand: estimatedBand ?? undefined,
    },
  });

  if (skill && estimatedBand !== null) {
    const field = skill === "LISTENING" ? "currentBandListening" : "currentBandReading";
    await prisma.profile.update({
      where: { userId },
      data: { [field]: estimatedBand },
    });
  }

  await awardXp(userId, XP_REWARDS.TEST_SUBMITTED, "TEST_SUBMITTED");
  await recordDailyActivity(userId);
  await checkAchievements(userId);

  await createNotification(
    userId,
    "TEST_RESULT",
    "Your results are ready",
    estimatedBand !== null
      ? `${attempt.test.title}: estimated band ${estimatedBand.toFixed(1)}.`
      : `${attempt.test.title}: scored ${correctCount} correct.`,
  );

  revalidatePath("/dashboard");
  return { ok: true, attemptId };
}
