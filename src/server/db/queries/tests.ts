import { prisma } from "@/server/db/client";
import type { IeltsModule, Skill } from "@prisma/client";

/**
 * `module: null` means module-agnostic content (e.g. Listening genuinely
 * doesn't differ by module in real IELTS) — shown under both tabs rather
 * than hidden from either.
 */
export async function getPublishedTests(skill: Skill, module: IeltsModule) {
  return prisma.test.findMany({
    where: {
      status: "PUBLISHED",
      sections: { some: { skill } },
      OR: [{ module: null }, { module }],
    },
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

export async function getTestByIdForEdit(testId: string) {
  return prisma.test.findUnique({
    where: { id: testId },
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

/**
 * Inverse of insertTestFromImport/updateTestFromImport — converts a fetched
 * Test (with nested sections/passages/audios/questions/options) back into
 * the same JSON shape the admin New/Edit Test form's textarea expects, so
 * editing round-trips through the identical structure it was created from.
 */
export function serializeTestForEditJson(test: NonNullable<Awaited<ReturnType<typeof getTestByIdForEdit>>>) {
  return {
    title: test.title,
    slug: test.slug,
    description: test.description ?? "",
    module: test.module ?? undefined,
    difficulty: test.difficulty ?? "",
    durationMins: test.durationMins ?? 30,
    isDiagnostic: test.isDiagnostic,
    sections: test.sections.map((section) => ({
      skill: section.skill,
      order: section.order,
      title: section.title ?? "",
      instructions: section.instructions ?? "",
      passages: section.passages.map((p) => ({ title: p.title, body: p.body, order: p.order })),
      audios: section.audios.map((a) => ({
        title: a.title,
        url: a.url,
        transcript: a.transcript ?? "",
        order: a.order,
      })),
      questions: section.questions.map((q) => {
        const passageIndex = q.passageId
          ? section.passages.findIndex((p) => p.id === q.passageId)
          : -1;
        const audioIndex = q.audioId ? section.audios.findIndex((a) => a.id === q.audioId) : -1;
        return {
          type: q.type,
          order: q.order,
          prompt: q.prompt,
          ...(passageIndex >= 0 ? { passageIndex } : {}),
          ...(audioIndex >= 0 ? { audioIndex } : {}),
          options: q.options.map((o) => ({ label: o.label, value: o.value })),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation ?? "",
        };
      }),
    })),
  };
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
