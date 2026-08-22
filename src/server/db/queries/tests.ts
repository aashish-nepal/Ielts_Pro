import { prisma } from "@/server/db/client";
import type { Skill } from "@prisma/client";

export async function getPublishedTests(skill: Skill) {
  return prisma.test.findMany({
    where: { status: "PUBLISHED", sections: { some: { skill } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getTestBySlug(slug: string) {
  return prisma.test.findUnique({
    where: { slug },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          passages: { orderBy: { order: "asc" } },
          audios: { orderBy: { order: "asc" } },
          questions: {
            orderBy: { order: "asc" },
            include: { options: { orderBy: { order: "asc" } } },
          },
        },
      },
    },
  });
}

export async function getUserAttemptsForTest(userId: string, testId: string) {
  return prisma.testAttempt.findMany({
    where: { userId, testId },
    orderBy: { startedAt: "desc" },
  });
}

export async function getAttemptResult(attemptId: string, userId: string) {
  return prisma.testAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      test: true,
      questionAttempts: {
        include: {
          question: { include: { options: { orderBy: { order: "asc" } } } },
        },
      },
    },
  });
}
