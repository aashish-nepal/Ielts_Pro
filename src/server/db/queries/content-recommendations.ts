import { prisma } from "@/server/db/client";
import type { IeltsModule } from "@prisma/client";

/**
 * "Next best" content pickers shared by the AI study-plan resolver (Phase 2)
 * and the daily practice set query (Phase 5) — both need "the newest
 * published item this user hasn't already done" for a given content type.
 */

export async function findNextWritingPrompt(userId: string, module?: IeltsModule) {
  return prisma.writingPrompt.findFirst({
    where: {
      status: "PUBLISHED",
      ...(module ? { module } : {}),
      submissions: { none: { userId } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function findNextSpeakingPrompt() {
  // SpeakingSession stores prompt ids inside a JSON `responses` blob rather
  // than a real FK, so "already done" can't be filtered with a relation
  // query here — always surface the newest published prompt.
  return prisma.speakingPrompt.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
  });
}

export async function findNextTest(
  userId: string,
  skill: "READING" | "LISTENING",
  module?: IeltsModule,
) {
  return prisma.test.findFirst({
    where: {
      status: "PUBLISHED",
      sections: { some: { skill } },
      ...(module ? { module } : {}),
      attempts: { none: { userId } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function findNextGrammarLesson(userId: string) {
  // GrammarLesson has no per-user completion tracking — use "not already
  // recommended to this user via a StudyTask" as the closest available proxy
  // for "not already done".
  return prisma.grammarLesson.findFirst({
    where: {
      status: "PUBLISHED",
      studyTasks: { none: { studyPlan: { userId } } },
    },
    orderBy: { createdAt: "desc" },
  });
}
