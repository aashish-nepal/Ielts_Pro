"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { awardXp, recordDailyActivity, XP_REWARDS } from "@/lib/gamification";
import { checkAchievements } from "@/lib/achievements";
import type { ActionResult } from "./auth";

export async function updateStudyTaskStatus(
  taskId: string,
  status: "COMPLETED" | "SKIPPED",
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };

  const task = await prisma.studyTask.findFirst({
    where: { id: taskId, studyPlan: { userId: session.user.id } },
  });
  if (!task) return { ok: false, error: "Task not found." };

  await prisma.studyTask.update({ where: { id: taskId }, data: { status } });

  if (status === "COMPLETED") {
    await awardXp(session.user.id, XP_REWARDS.STUDY_TASK_COMPLETED, "STUDY_TASK_COMPLETED");
    await recordDailyActivity(session.user.id);
    await checkAchievements(session.user.id);
  }

  revalidatePath("/dashboard");
  revalidatePath("/study-plan");
  return { ok: true };
}

export async function rescheduleStudyTask(
  taskId: string,
  newDate: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };

  const task = await prisma.studyTask.findFirst({
    where: { id: taskId, studyPlan: { userId: session.user.id } },
  });
  if (!task) return { ok: false, error: "Task not found." };

  await prisma.studyTask.update({
    where: { id: taskId },
    data: { scheduledFor: new Date(newDate), status: "PENDING" },
  });

  revalidatePath("/dashboard");
  revalidatePath("/study-plan");
  return { ok: true };
}
