import { prisma } from "@/server/db/client";
import type { IeltsModule } from "@prisma/client";

export async function getPublishedWritingPrompts(module?: IeltsModule) {
  return prisma.writingPrompt.findMany({
    where: { status: "PUBLISHED", ...(module ? { module } : {}) },
    orderBy: { createdAt: "asc" },
  });
}

export async function getWritingPrompt(promptId: string) {
  return prisma.writingPrompt.findUnique({ where: { id: promptId } });
}

export async function getWritingSubmission(submissionId: string, userId: string) {
  return prisma.writingSubmission.findFirst({
    where: { id: submissionId, userId },
    include: { prompt: true, evaluation: true },
  });
}
