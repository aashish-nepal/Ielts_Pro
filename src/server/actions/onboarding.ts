"use server";

import { addDays } from "date-fns";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { generateDefaultPlan } from "@/lib/study-plan";
import type { ActionResult } from "./auth";

export async function completeOnboarding(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };

  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { ieltsModule, targetBand, examDate, dailyStudyMins, biggestWeakness } = parsed.data;
  const userId = session.user.id;

  await prisma.profile.upsert({
    where: { userId },
    create: {
      userId,
      ieltsModule,
      targetBand,
      examDate: new Date(examDate),
      dailyStudyMins,
      biggestWeakness,
      onboardingCompletedAt: new Date(),
    },
    update: {
      ieltsModule,
      targetBand,
      examDate: new Date(examDate),
      dailyStudyMins,
      biggestWeakness,
      onboardingCompletedAt: new Date(),
    },
  });

  await prisma.streak.upsert({
    where: { userId },
    create: { userId, currentStreak: 0, longestStreak: 0 },
    update: {},
  });

  const existingPlan = await prisma.studyPlan.findFirst({
    where: { userId, isActive: true },
  });
  if (!existingPlan) {
    const plannedTasks = generateDefaultPlan(dailyStudyMins, biggestWeakness);
    const startDate = new Date();

    await prisma.studyPlan.create({
      data: {
        userId,
        startDate,
        isActive: true,
        tasks: {
          create: plannedTasks.map((t) => ({
            scheduledFor: addDays(startDate, t.dayOffset),
            skill: t.skill,
            title: t.title,
            durationMins: t.durationMins,
          })),
        },
      },
    });
  }

  return { ok: true };
}
