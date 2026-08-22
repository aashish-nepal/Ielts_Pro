import { notFound } from "next/navigation";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getSpeakingSession } from "@/server/db/queries/speaking";
import { SpeakingResults } from "@/features/speaking/components/speaking-results";

export default async function SpeakingResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const user = await requireOnboardedUser();
  const { sessionId } = await params;
  const session = await getSpeakingSession(sessionId, user.id);
  if (!session) notFound();

  const responses = session.responses as unknown as {
    part: string;
    question: string;
    transcript: string;
  }[];

  return (
    <SpeakingResults
      responses={responses}
      evaluation={session.evaluation}
      sessionId={session.id}
    />
  );
}
