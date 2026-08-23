import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedTests } from "@/server/db/queries/tests";
import { TestList } from "@/features/test-engine/components/test-list";
import { ModuleSwitcher } from "@/components/shared/module-switcher";

export const metadata: Metadata = { title: "Reading Practice" };

export default async function ReadingPracticePage() {
  const user = await requireOnboardedUser();
  const [academicTests, generalTests] = await Promise.all([
    getPublishedTests("READING", "ACADEMIC"),
    getPublishedTests("READING", "GENERAL_TRAINING"),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Reading practice</h1>
      <p className="text-muted-foreground">
        Passage-based tests covering the official IELTS question types.
      </p>
      <div className="mt-6">
        <ModuleSwitcher
          defaultModule={user.profile?.ieltsModule ?? "ACADEMIC"}
          academic={<TestList tests={academicTests} skillPath="reading" skillLabel="Reading" />}
          general={<TestList tests={generalTests} skillPath="reading" skillLabel="Reading" />}
        />
      </div>
    </div>
  );
}
