import { getTestBySlug } from "@/server/db/queries/tests";
import { startAttempt } from "@/server/actions/test-attempts";
import { prisma } from "@/server/db/client";
import type { Skill } from "@prisma/client";

export async function loadTestForAttempt(slug: string, skill: Skill) {
  const test = await getTestBySlug(slug);
  if (!test) return null;
  if (!test.sections.some((s) => s.skill === skill)) return null;

  const attemptId = await startAttempt(test.id);

  const existingAnswers = await prisma.questionAttempt.findMany({
    where: { testAttemptId: attemptId },
  });
  const initialAnswers = Object.fromEntries(
    existingAnswers.map((qa) => [
      qa.questionId,
      (qa.response as { value?: string } | null)?.value ?? "",
    ]),
  );

  const passages = test.sections.flatMap((s) =>
    s.passages.map((p) => ({ id: p.id, title: p.title, body: p.body })),
  );
  const audios = test.sections.flatMap((s) =>
    s.audios.map((a) => ({ id: a.id, title: a.title, url: a.url })),
  );
  const questions = test.sections.flatMap((s) =>
    s.questions.map((q) => ({
      id: q.id,
      order: q.order,
      prompt: q.prompt,
      passageId: q.passageId,
      audioId: q.audioId,
      options: q.options.map((o) => ({ id: o.id, label: o.label, value: o.value })),
    })),
  );

  return {
    testId: test.id,
    testTitle: test.title,
    durationMins: test.durationMins ?? 30,
    attemptId,
    passages,
    audios,
    questions,
    initialAnswers,
  };
}
