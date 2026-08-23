import { prisma } from "@/server/db/client";

export async function getSpeakingTestPrompts() {
  const [part1, part2, part3] = await Promise.all([
    prisma.speakingPrompt.findFirst({
      where: { part: "PART_1", status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.speakingPrompt.findFirst({
      where: { part: "PART_2", status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.speakingPrompt.findFirst({
      where: { part: "PART_3", status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return { part1, part2, part3 };
}

export async function getSpeakingPrompt(id: string) {
  return prisma.speakingPrompt.findUnique({ where: { id } });
}

export async function getSpeakingSession(sessionId: string, userId: string) {
  return prisma.speakingSession.findFirst({
    where: { id: sessionId, userId },
    include: { evaluation: true },
  });
}
