"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth, signOut } from "@/server/auth";
import type { ActionResult } from "./auth";

export async function updateProfileSettings(input: {
  name: string;
  country: string;
  targetCountry: string;
  targetBand: number;
  dailyStudyMins: number;
  hideFromLeaderboard: boolean;
  notifyStudyReminders: boolean;
  notifyStreakReminders: boolean;
  notifyProductUpdates: boolean;
}): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };
  const userId = session.user.id;

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { name: input.name } }),
    prisma.profile.update({
      where: { userId },
      data: {
        country: input.country || null,
        targetCountry: input.targetCountry || null,
        targetBand: input.targetBand,
        dailyStudyMins: input.dailyStudyMins,
        hideFromLeaderboard: input.hideFromLeaderboard,
        notifyStudyReminders: input.notifyStudyReminders,
        notifyStreakReminders: input.notifyStreakReminders,
        notifyProductUpdates: input.notifyProductUpdates,
      },
    }),
  ]);

  revalidatePath("/settings");
  return { ok: true };
}

export async function deleteAccount(): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };

  await prisma.user.update({
    where: { id: session.user.id },
    data: { deletedAt: new Date(), email: `deleted-${session.user.id}@bandora.invalid` },
  });

  await signOut({ redirect: false });
  return { ok: true };
}
