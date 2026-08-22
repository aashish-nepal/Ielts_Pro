import { isToday, isYesterday } from "date-fns";
import { prisma } from "@/server/db/client";
import { createNotification } from "@/lib/notifications";

const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100];

export const XP_REWARDS = {
  STUDY_TASK_COMPLETED: 10,
  TEST_SUBMITTED: 25,
  WRITING_EVALUATED: 15,
  SPEAKING_EVALUATED: 15,
} as const;

export async function awardXp(
  userId: string,
  amount: number,
  reason: keyof typeof XP_REWARDS | string,
) {
  await prisma.xPTransaction.create({ data: { userId, amount, reason } });
}

/** Called on any qualifying daily-activity event (task completed, test submitted). */
export async function recordDailyActivity(userId: string) {
  const streak = await prisma.streak.findUnique({ where: { userId } });

  if (!streak) {
    await prisma.streak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastActiveDate: new Date() },
    });
    return;
  }

  if (streak.lastActiveDate && isToday(streak.lastActiveDate)) {
    return; // already counted today
  }

  const continuesStreak = streak.lastActiveDate ? isYesterday(streak.lastActiveDate) : false;
  const nextStreak = continuesStreak ? streak.currentStreak + 1 : 1;

  await prisma.streak.update({
    where: { userId },
    data: {
      currentStreak: nextStreak,
      longestStreak: Math.max(nextStreak, streak.longestStreak),
      lastActiveDate: new Date(),
    },
  });

  if (STREAK_MILESTONES.includes(nextStreak)) {
    await createNotification(
      userId,
      "STREAK_REMINDER",
      `🔥 ${nextStreak}-day streak!`,
      `You've studied ${nextStreak} days in a row — keep it going.`,
    );
  }
}
