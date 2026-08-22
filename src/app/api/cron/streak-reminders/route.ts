import { NextResponse } from "next/server";
import { isYesterday } from "date-fns";
import { prisma } from "@/server/db/client";
import { createNotification } from "@/lib/notifications";

/**
 * Intended to be hit once a day by a scheduler (Vercel Cron — see
 * vercel.json). Not triggered by anything locally; call it manually or wait
 * for the platform's cron to fire in production. Finds users whose streak
 * is still active but who haven't studied yet today, and nudges them before
 * midnight resets it to zero.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const atRiskStreaks = await prisma.streak.findMany({
    where: { currentStreak: { gt: 0 }, lastActiveDate: { not: null } },
    select: { userId: true, currentStreak: true, lastActiveDate: true },
  });

  let notified = 0;
  for (const streak of atRiskStreaks) {
    if (!streak.lastActiveDate || !isYesterday(streak.lastActiveDate)) continue;

    await createNotification(
      streak.userId,
      "STREAK_REMINDER",
      "Your streak is at risk",
      `You have a ${streak.currentStreak}-day streak — study today to keep it alive.`,
    );
    notified++;
  }

  return NextResponse.json({ checked: atRiskStreaks.length, notified });
}
