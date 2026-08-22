import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedTests } from "@/server/db/queries/tests";
import { TestList } from "@/features/test-engine/components/test-list";

export const metadata: Metadata = { title: "Reading Practice" };

export default async function ReadingPracticePage() {
  await requireOnboardedUser();
  const tests = await getPublishedTests("READING");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Reading practice</h1>
      <p className="text-muted-foreground">
        Passage-based tests covering the official IELTS question types.
      </p>
      <div className="mt-6">
        <TestList tests={tests} skillPath="reading" skillLabel="Reading" />
      </div>
    </div>
  );
}
