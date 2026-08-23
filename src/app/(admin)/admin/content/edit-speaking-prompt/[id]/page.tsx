import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSpeakingPrompt } from "@/server/db/queries/speaking";
import { SpeakingPromptForm } from "@/features/admin/components/speaking-prompt-form";

export const metadata: Metadata = { title: "Admin — Edit Speaking Prompt" };

export default async function EditSpeakingPromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prompt = await getSpeakingPrompt(id);
  if (!prompt) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit speaking prompt</h1>
        <p className="text-muted-foreground">Changes apply immediately, regardless of status.</p>
      </div>
      <SpeakingPromptForm
        promptId={prompt.id}
        initial={{
          part: prompt.part,
          topic: prompt.topic,
          cueCardText: prompt.cueCardText ?? "",
          followUps: prompt.followUps,
        }}
      />
    </div>
  );
}
