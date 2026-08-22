import { notFound } from "next/navigation";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getAttemptResult } from "@/server/db/queries/tests";
import { TestResults } from "@/features/test-engine/components/test-results";

export default async function ListeningResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await requireOnboardedUser();
  const { attemptId } = await params;
  const attempt = await getAttemptResult(attemptId, user.id);
  if (!attempt || attempt.status !== "EVALUATED") notFound();

  const questions = attempt.questionAttempts
    .sort((a, b) => a.question.order - b.question.order)
    .map((qa) => {
      const correctAnswer = qa.question.correctAnswer as { value: string };
      const matchingOption = qa.question.options.find((o) => o.value === correctAnswer.value);
      return {
        id: qa.id,
        order: qa.question.order,
        prompt: qa.question.prompt,
        userAnswer: (qa.response as { value?: string } | null)?.value ?? "",
        correctAnswerLabel: matchingOption?.label ?? correctAnswer.value,
        isCorrect: qa.isCorrect,
        explanation: qa.question.explanation,
      };
    });

  return (
    <TestResults
      testTitle={attempt.test.title}
      rawScore={attempt.rawScore ?? 0}
      totalQuestions={questions.length}
      estimatedBand={attempt.estimatedBand}
      questions={questions}
      skillPath="listening"
    />
  );
}
