import { prisma } from "@/server/db/client";

/**
 * Achievement keys must match the seeded Achievement.key values in
 * prisma/seed.ts. Each checker is cheap (count queries on indexed columns)
 * and safe to call after any user activity — already-earned achievements
 * are skipped via the unique (userId, achievementId) constraint.
 */
const ACHIEVEMENT_CHECKS: Record<string, (userId: string) => Promise<boolean>> = {
  "first-test": async (userId) =>
    (await prisma.testAttempt.count({ where: { userId, status: "EVALUATED" } })) >= 1,

  "streak-7": async (userId) => {
    const streak = await prisma.streak.findUnique({ where: { userId } });
    return (streak?.longestStreak ?? 0) >= 7;
  },

  "first-band-7": async (userId) => {
    const [attempt, writing, speaking] = await Promise.all([
      prisma.testAttempt.count({ where: { userId, estimatedBand: { gte: 7 } } }),
      prisma.writingEvaluation.count({
        where: { submission: { userId }, overallBand: { gte: 7 } },
      }),
      prisma.speakingEvaluation.count({
        where: { session: { userId }, overallBand: { gte: 7 } },
      }),
    ]);
    return attempt + writing + speaking >= 1;
  },

  "speaking-10": async (userId) =>
    (await prisma.speakingEvaluation.count({ where: { session: { userId } } })) >= 10,

  "writing-20": async (userId) =>
    (await prisma.writingEvaluation.count({ where: { submission: { userId } } })) >= 20,

  "vocab-100": async (userId) =>
    (await prisma.vocabularyProgress.count({ where: { userId, reviewCount: { gte: 1 } } })) >= 100,
};

export async function checkAchievements(userId: string) {
  const achievements = await prisma.achievement.findMany({
    where: { key: { in: Object.keys(ACHIEVEMENT_CHECKS) } },
  });
  const earned = new Set(
    (await prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } })).map(
      (a) => a.achievementId,
    ),
  );

  for (const achievement of achievements) {
    if (earned.has(achievement.id)) continue;
    const check = ACHIEVEMENT_CHECKS[achievement.key];
    if (check && (await check(userId))) {
      await prisma.userAchievement.create({
        data: { userId, achievementId: achievement.id },
      });
    }
  }
}
