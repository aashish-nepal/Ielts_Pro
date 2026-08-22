import { notFound } from "next/navigation";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getWritingSubmission } from "@/server/db/queries/writing";
import { WritingFeedback } from "@/features/writing/components/writing-feedback";

export default async function WritingFeedbackPage({
  params,
}: {
  params: Promise<{ submissionId: string }>;
}) {
  const user = await requireOnboardedUser();
  const { submissionId } = await params;
  const submission = await getWritingSubmission(submissionId, user.id);
  if (!submission) notFound();

  return (
    <WritingFeedback
      promptTitle={submission.prompt.title}
      wordCount={submission.wordCount}
      evaluation={submission.evaluation}
      submissionId={submission.id}
    />
  );
}
