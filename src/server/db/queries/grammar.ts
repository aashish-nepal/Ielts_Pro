import { prisma } from "@/server/db/client";

export async function getPublishedGrammarLessons() {
  return prisma.grammarLesson.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });
}

export async function getGrammarLessonBySlug(slug: string) {
  return prisma.grammarLesson.findUnique({ where: { slug } });
}
