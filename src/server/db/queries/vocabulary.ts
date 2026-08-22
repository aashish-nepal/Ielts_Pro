import { prisma } from "@/server/db/client";

export async function getDueWordsForReview(userId: string, limit = 15) {
  const now = new Date();

  const [due, unseen] = await Promise.all([
    prisma.vocabularyProgress.findMany({
      where: { userId, nextReviewAt: { lte: now } },
      include: { word: true },
      orderBy: { nextReviewAt: "asc" },
      take: limit,
    }),
    prisma.vocabularyWord.findMany({
      where: { status: "PUBLISHED", progress: { none: { userId } } },
      take: limit,
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const dueWords = due.map((p) => ({ word: p.word, progress: p }));
  const remaining = Math.max(0, limit - dueWords.length);
  const newWords = unseen.slice(0, remaining).map((word) => ({ word, progress: null }));

  return [...dueWords, ...newWords];
}

export async function getAllPublishedWords(userId: string) {
  const words = await prisma.vocabularyWord.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { word: "asc" },
    include: { progress: { where: { userId } } },
  });
  return words.map((w) => ({ ...w, progress: w.progress[0] ?? null }));
}

export async function getVocabularyStats(userId: string) {
  const [total, mastered, dueCount] = await Promise.all([
    prisma.vocabularyWord.count({ where: { status: "PUBLISHED" } }),
    prisma.vocabularyProgress.count({ where: { userId, masteryPercent: { gte: 80 } } }),
    prisma.vocabularyProgress.count({ where: { userId, nextReviewAt: { lte: new Date() } } }),
  ]);
  return { total, mastered, dueCount };
}
