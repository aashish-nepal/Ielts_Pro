import { prisma } from "@/server/db/client";
import type { NotificationType } from "@prisma/client";

const PREFERENCE_FIELD: Partial<Record<NotificationType, "notifyStudyReminders" | "notifyStreakReminders" | "notifyProductUpdates">> = {
  STUDY_REMINDER: "notifyStudyReminders",
  STREAK_REMINDER: "notifyStreakReminders",
  SYSTEM: "notifyProductUpdates",
};

/**
 * Creates an in-app notification, respecting the user's preference toggles.
 * TEST_RESULT and SUBSCRIPTION notifications are never muted — they're
 * direct consequences of something the user just did, not a nudge.
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
) {
  const preferenceField = PREFERENCE_FIELD[type];
  if (preferenceField) {
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { [preferenceField]: true },
    });
    if (profile && profile[preferenceField as keyof typeof profile] === false) return;
  }

  await prisma.notification.create({ data: { userId, type, title, body } });
}
