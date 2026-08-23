import { prisma } from "@/server/db/client";
import type { Prisma } from "@prisma/client";
import type { TestImportInput } from "@/lib/validation/admin-content";

type TxClient = Prisma.TransactionClient;

async function createTestSections(
  tx: TxClient,
  testId: string,
  sections: Omit<TestImportInput, "slug">["sections"],
) {
  for (const section of sections) {
    const createdSection = await tx.testSection.create({
      data: {
        testId,
        skill: section.skill,
        order: section.order,
        title: section.title || null,
        instructions: section.instructions || null,
      },
    });

    const passageIds: string[] = [];
    for (const passage of section.passages) {
      const created = await tx.passage.create({
        data: { testSectionId: createdSection.id, ...passage },
      });
      passageIds.push(created.id);
    }

    const audioIds: string[] = [];
    for (const audio of section.audios) {
      const created = await tx.audio.create({
        data: {
          testSectionId: createdSection.id,
          title: audio.title,
          url: audio.url,
          transcript: audio.transcript || null,
          order: audio.order,
        },
      });
      audioIds.push(created.id);
    }

    for (const question of section.questions) {
      await tx.question.create({
        data: {
          testSectionId: createdSection.id,
          passageId: question.passageIndex !== undefined ? passageIds[question.passageIndex] : null,
          audioId: question.audioIndex !== undefined ? audioIds[question.audioIndex] : null,
          type: question.type,
          prompt: question.prompt,
          order: question.order,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation || null,
          options: {
            create: question.options.map((opt, i) => ({
              label: opt.label,
              value: opt.value,
              order: i + 1,
            })),
          },
        },
      });
    }
  }
}

/**
 * Shared Test→TestSection→Passage/Audio→Question→Option transactional
 * insert, used by both the admin JSON-paste import and the AI content
 * generation pipeline. Always creates as DRAFT — neither caller publishes
 * directly. `slug` is passed separately since callers derive it differently
 * (validated in the pasted JSON vs. slugified from an AI-generated title).
 */
export async function insertTestFromImport(slug: string, data: Omit<TestImportInput, "slug">) {
  return prisma.$transaction(async (tx) => {
    const createdTest = await tx.test.create({
      data: {
        title: data.title,
        slug,
        description: data.description || null,
        module: data.module,
        difficulty: data.difficulty || null,
        durationMins: data.durationMins,
        isDiagnostic: data.isDiagnostic,
        status: "DRAFT",
      },
    });

    await createTestSections(tx, createdTest.id, data.sections);

    return createdTest;
  });
}

/**
 * Replaces an existing test's content in place (same id/status, editable
 * slug) — the admin content review page's "edit" flow. Destructively
 * replaces all sections/passages/audios/questions/options rather than
 * diffing them, which is why callers must confirm the test has no
 * TestAttempt rows first (cascades would silently wipe QuestionAttempt
 * history for anyone who already took it).
 */
export async function updateTestFromImport(
  testId: string,
  slug: string,
  data: Omit<TestImportInput, "slug">,
) {
  return prisma.$transaction(async (tx) => {
    const updatedTest = await tx.test.update({
      where: { id: testId },
      data: {
        title: data.title,
        slug,
        description: data.description || null,
        module: data.module,
        difficulty: data.difficulty || null,
        durationMins: data.durationMins,
        isDiagnostic: data.isDiagnostic,
      },
    });

    // Cascades to passages/audios/questions/options for this test's sections.
    await tx.testSection.deleteMany({ where: { testId } });
    await createTestSections(tx, testId, data.sections);

    return updatedTest;
  });
}
