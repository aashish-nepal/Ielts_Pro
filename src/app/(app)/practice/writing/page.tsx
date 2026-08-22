import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedWritingPrompts } from "@/server/db/queries/writing";
import { WritingPromptList } from "@/features/writing/components/writing-prompt-list";

export const metadata: Metadata = { title: "Writing Practice" };

export default async function WritingPracticePage() {
  await requireOnboardedUser();
  const prompts = await getPublishedWritingPrompts();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Writing practice</h1>
      <p className="text-muted-foreground">
        Submit a response and get AI feedback on Task Response, Coherence, Lexical
        Resource, and Grammar.
      </p>
      <div className="mt-6">
        <WritingPromptList prompts={prompts} />
      </div>
    </div>
  );
}
