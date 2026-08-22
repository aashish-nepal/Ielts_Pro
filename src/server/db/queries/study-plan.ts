import { prisma } from "@/server/db/client";

export async function getActiveStudyPlan(userId: string) {
  return prisma.studyPlan.findFirst({
    where: { userId, isActive: true },
    include: { tasks: { orderBy: { scheduledFor: "asc" } } },
  });
}
