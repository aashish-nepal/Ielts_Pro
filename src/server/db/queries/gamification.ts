import { prisma } from "@/server/db/client";

export async function getUserAchievements(userId: string) {
  const [all, earned] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { title: "asc" } }),
    prisma.userAchievement.findMany({ where: { userId } }),
  ]);
  const earnedMap = new Map(earned.map((e) => [e.achievementId, e.earnedAt]));
  return all.map((a) => ({ ...a, earnedAt: earnedMap.get(a.id) ?? null }));
}

export async function getGlobalLeaderboard(limit = 20) {
  const xpByUser = await prisma.xPTransaction.groupBy({
    by: ["userId"],
    _sum: { amount: true },
    orderBy: { _sum: { amount: "desc" } },
    take: limit * 2, // over-fetch since some may be hidden
  });

  const userIds = xpByUser.map((x) => x.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds }, profile: { hideFromLeaderboard: false } },
    select: { id: true, name: true },
  });
  const visibleIds = new Set(users.map((u) => u.id));
  const nameById = new Map(users.map((u) => [u.id, u.name ?? "Student"]));

  return xpByUser
    .filter((x) => visibleIds.has(x.userId))
    .slice(0, limit)
    .map((x, i) => ({
      rank: i + 1,
      userId: x.userId,
      name: nameById.get(x.userId) ?? "Student",
      xp: x._sum.amount ?? 0,
    }));
}
