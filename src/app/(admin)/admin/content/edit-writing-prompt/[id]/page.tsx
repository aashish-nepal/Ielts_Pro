import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWritingPrompt } from "@/server/db/queries/writing";
import { WritingPromptForm } from "@/features/admin/components/writing-prompt-form";

export const metadata: Metadata = { title: "Admin — Edit Writing Prompt" };

export default async function EditWritingPromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prompt = await getWritingPrompt(id);
  if (!prompt) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit writing prompt</h1>
        <p className="text-muted-foreground">Changes apply immediately, regardless of status.</p>
      </div>
      <WritingPromptForm
        promptId={prompt.id}
        initial={{
          module: prompt.module,
          type: prompt.type,
          title: prompt.title,
          prompt: prompt.prompt,
          minWords: prompt.minWords,
          imageUrl: prompt.imageUrl ?? "",
        }}
      />
    </div>
  );
}
