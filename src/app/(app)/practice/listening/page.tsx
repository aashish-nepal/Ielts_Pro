import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedTests } from "@/server/db/queries/tests";
import { TestList } from "@/features/test-engine/components/test-list";

export const metadata: Metadata = { title: "Listening Practice" };

export default async function ListeningPracticePage() {
  await requireOnboardedUser();
  const tests = await getPublishedTests("LISTENING");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Listening practice</h1>
      <p className="text-muted-foreground">
        Full audio sections with a transcript revealed after you submit.
      </p>
      <div className="mt-6">
        <TestList tests={tests} skillPath="listening" skillLabel="Listening" />
      </div>
    </div>
  );
}
