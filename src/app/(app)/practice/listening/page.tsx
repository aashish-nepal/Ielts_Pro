import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedTests } from "@/server/db/queries/tests";
import { TestList } from "@/features/test-engine/components/test-list";
import { ModuleSwitcher } from "@/components/shared/module-switcher";

export const metadata: Metadata = { title: "Listening Practice" };

export default async function ListeningPracticePage() {
  const user = await requireOnboardedUser();
  const [academicTests, generalTests] = await Promise.all([
    getPublishedTests("LISTENING", "ACADEMIC"),
    getPublishedTests("LISTENING", "GENERAL_TRAINING"),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Listening practice</h1>
      <p className="text-muted-foreground">
        Full audio sections with a transcript revealed after you submit.
      </p>
      <div className="mt-6">
        <ModuleSwitcher
          defaultModule={user.profile?.ieltsModule ?? "ACADEMIC"}
          academic={<TestList tests={academicTests} skillPath="listening" skillLabel="Listening" />}
          general={<TestList tests={generalTests} skillPath="listening" skillLabel="Listening" />}
        />
      </div>
    </div>
  );
}
