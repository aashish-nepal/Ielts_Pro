import { notFound } from "next/navigation";
import { loadTestForAttempt } from "@/features/test-engine/lib/load-test-for-attempt";
import { TestRunner } from "@/features/test-engine/components/test-runner";

export default async function ReadingTestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadTestForAttempt(slug, "READING");
  if (!data) notFound();

  return (
    <TestRunner
      testTitle={data.testTitle}
      attemptId={data.attemptId}
      durationMins={data.durationMins}
      skill="READING"
      passages={data.passages}
      audios={data.audios}
      questions={data.questions}
      initialAnswers={data.initialAnswers}
    />
  );
}
