import { startOfWeek, subWeeks, format } from "date-fns";
import { prisma } from "@/server/db/client";

export type TrendPoint = { date: string; band: number };

export async function getProgressAnalytics(userId: string) {
  const [readingAttempts, listeningAttempts, writingEvals, speakingEvals, studyTasks] =
    await Promise.all([
      prisma.testAttempt.findMany({
        where: { userId, status: "EVALUATED", test: { sections: { some: { skill: "READING" } } } },
        orderBy: { submittedAt: "asc" },
        select: { submittedAt: true, estimatedBand: true },
      }),
      prisma.testAttempt.findMany({
        where: { userId, status: "EVALUATED", test: { sections: { some: { skill: "LISTENING" } } } },
        orderBy: { submittedAt: "asc" },
        select: { submittedAt: true, estimatedBand: true },
      }),
      prisma.writingEvaluation.findMany({
        where: { submission: { userId } },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true, overallBand: true },
      }),
      prisma.speakingEvaluation.findMany({
        where: { session: { userId } },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true, overallBand: true },
      }),
      prisma.studyTask.findMany({
        where: {
          studyPlan: { userId },
          status: "COMPLETED",
          scheduledFor: { gte: subWeeks(new Date(), 8) },
        },
        select: { scheduledFor: true, durationMins: true },
      }),
    ]);

  const toPoints = (rows: { submittedAt?: Date | null; createdAt?: Date; estimatedBand?: number | null; overallBand?: number }[]): TrendPoint[] =>
    rows
      .map((r) => ({
        date: format((r.submittedAt ?? r.createdAt)!, "MMM d"),
        band: r.estimatedBand ?? r.overallBand ?? 0,
      }))
      .filter((p) => p.band > 0);

  const skillSeries = {
    LISTENING: toPoints(listeningAttempts),
    READING: toPoints(readingAttempts),
    WRITING: toPoints(writingEvals),
    SPEAKING: toPoints(speakingEvals),
  };

  const totalDataPoints = Object.values(skillSeries).reduce((sum, s) => sum + s.length, 0);

  const weekBuckets = new Map<string, number>();
  for (let i = 7; i >= 0; i--) {
    const weekStart = startOfWeek(subWeeks(new Date(), i));
    weekBuckets.set(format(weekStart, "MMM d"), 0);
  }
  for (const task of studyTasks) {
    const label = format(startOfWeek(task.scheduledFor), "MMM d");
    if (weekBuckets.has(label)) {
      weekBuckets.set(label, (weekBuckets.get(label) ?? 0) + task.durationMins);
    }
  }
  const weeklyMinutes = Array.from(weekBuckets.entries()).map(([week, minutes]) => ({
    week,
    minutes,
  }));

  return { skillSeries, weeklyMinutes, totalDataPoints };
}
