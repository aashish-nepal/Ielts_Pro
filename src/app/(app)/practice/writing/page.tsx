import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedWritingPrompts } from "@/server/db/queries/writing";
import { WritingPromptList } from "@/features/writing/components/writing-prompt-list";
import { ModuleSwitcher } from "@/components/shared/module-switcher";

export const metadata: Metadata = { title: "Writing Practice" };

export default async function WritingPracticePage() {
  const user = await requireOnboardedUser();
  const [academicPrompts, generalPrompts] = await Promise.all([
    getPublishedWritingPrompts("ACADEMIC"),
    getPublishedWritingPrompts("GENERAL_TRAINING"),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Writing practice</h1>
      <p className="text-muted-foreground">
        Submit a response and get AI feedback on Task Response, Coherence, Lexical
        Resource, and Grammar.
      </p>
      <div className="mt-6">
        <ModuleSwitcher
          defaultModule={user.profile?.ieltsModule ?? "ACADEMIC"}
          academic={<WritingPromptList prompts={academicPrompts} />}
          general={<WritingPromptList prompts={generalPrompts} />}
        />
      </div>
    </div>
  );
}
