import { startOfDay, endOfDay, startOfWeek, endOfWeek } from "date-fns";
import { prisma } from "@/server/db/client";

export async function getDashboardData(userId: string) {
  const now = new Date();

  const [profile, streak, xpAgg, todaysTasks, weeklyMinutesAgg, recentAttempts] =
    await Promise.all([
      prisma.profile.findUnique({ where: { userId } }),
      prisma.streak.findUnique({ where: { userId } }),
      prisma.xPTransaction.aggregate({
        where: { userId },
        _sum: { amount: true },
      }),
      prisma.studyTask.findMany({
        where: {
          studyPlan: { userId, isActive: true },
          scheduledFor: { gte: startOfDay(now), lte: endOfDay(now) },
        },
        orderBy: { createdAt: "asc" },
        include: {
          test: { select: { slug: true } },
          grammarLesson: { select: { slug: true } },
        },
      }),
      prisma.studyTask.aggregate({
        where: {
          studyPlan: { userId, isActive: true },
          status: "COMPLETED",
          scheduledFor: { gte: startOfWeek(now), lte: endOfWeek(now) },
        },
        _sum: { durationMins: true },
      }),
      prisma.testAttempt.findMany({
        where: { userId, status: "EVALUATED" },
        orderBy: { submittedAt: "desc" },
        take: 5,
        include: { test: true },
      }),
    ]);

  const skillScores = {
    LISTENING: profile?.currentBandListening ?? null,
    READING: profile?.currentBandReading ?? null,
    WRITING: profile?.currentBandWriting ?? null,
    SPEAKING: profile?.currentBandSpeaking ?? null,
  };

  const scoredSkills = Object.values(skillScores).filter(
    (v): v is number => v !== null,
  );
  const currentBand =
    profile?.currentBand ??
    (scoredSkills.length > 0
      ? Math.round((scoredSkills.reduce((a, b) => a + b, 0) / scoredSkills.length) * 2) / 2
      : null);

  const weakestSkill =
    scoredSkills.length > 0
      ? (Object.entries(skillScores)
          .filter(([, v]) => v !== null)
          .sort((a, b) => (a[1] as number) - (b[1] as number))[0]?.[0] as
          | keyof typeof skillScores
          | undefined)
      : profile?.biggestWeakness;

  return {
    profile,
    currentBand,
    targetBand: profile?.targetBand ?? null,
    skillScores,
    weakestSkill: weakestSkill ?? null,
    streak: streak?.currentStreak ?? 0,
    xp: xpAgg._sum.amount ?? 0,
    todaysTasks,
    weeklyStudyMinutes: weeklyMinutesAgg._sum.durationMins ?? 0,
    dailyGoalMinutes: profile?.dailyStudyMins ?? 30,
    recentAttempts,
    examDate: profile?.examDate ?? null,
  };
}
