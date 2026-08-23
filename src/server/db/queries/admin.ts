import { startOfMonth } from "date-fns";
import { prisma } from "@/server/db/client";

export async function getAdminOverview() {
  const monthStart = startOfMonth(new Date());

  const [
    totalUsers,
    newUsersThisMonth,
    proSubscribers,
    testsCompleted,
    aiUsageThisMonth,
    aiCostThisMonthCents,
    revenueThisMonthCents,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, createdAt: { gte: monthStart } } }),
    prisma.subscription.count({ where: { plan: "PRO", status: "ACTIVE" } }),
    prisma.testAttempt.count({ where: { status: "EVALUATED" } }),
    prisma.aIUsage.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.aIUsage.aggregate({
      where: { createdAt: { gte: monthStart } },
      _sum: { costCents: true },
    }),
    prisma.payment.aggregate({
      where: { status: "SUCCEEDED", createdAt: { gte: monthStart } },
      _sum: { amountCents: true },
    }),
  ]);

  return {
    totalUsers,
    newUsersThisMonth,
    proSubscribers,
    testsCompleted,
    aiUsageThisMonth,
    aiCostThisMonthCents: aiCostThisMonthCents._sum.costCents ?? 0,
    revenueThisMonthCents: revenueThisMonthCents._sum.amountCents ?? 0,
  };
}

export async function getAdminUsers(search: string) {
  return prisma.user.findMany({
    where: {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: "insensitive" } },
              { name: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { subscription: true, profile: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getTestAudioRows(testId: string) {
  const test = await prisma.test.findUnique({
    where: { id: testId },
    select: {
      id: true,
      title: true,
      sections: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          skill: true,
          audios: { orderBy: { order: "asc" }, select: { id: true, title: true, url: true } },
        },
      },
    },
  });
  return test;
}

export async function getContentOverview() {
  const [
    rawTests,
    questions,
    writingPrompts,
    speakingPrompts,
    vocabularyWords,
    grammarLessons,
    blogPosts,
    vocabularyWordItems,
    grammarLessonItems,
  ] = await Promise.all([
    prisma.test.findMany({
      orderBy: { createdAt: "desc" },
      include: { sections: { include: { audios: { select: { url: true } } } } },
    }),
    prisma.question.count(),
    prisma.writingPrompt.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.speakingPrompt.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.vocabularyWord.count({ where: { status: "PUBLISHED" } }),
    prisma.grammarLesson.count({ where: { status: "PUBLISHED" } }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.vocabularyWord.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.grammarLesson.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  const tests = rawTests.map(({ sections, ...test }) => ({
    ...test,
    needsAudio: sections.some((s) => s.audios.some((a) => a.url === "")),
  }));

  return {
    tests,
    questions,
    writingPrompts,
    speakingPrompts,
    vocabularyWords,
    grammarLessons,
    blogPosts,
    vocabularyWordItems,
    grammarLessonItems,
  };
}
