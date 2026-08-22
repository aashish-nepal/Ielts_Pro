import { notFound } from "next/navigation";
import { getWritingPrompt } from "@/server/db/queries/writing";
import { WritingEditor } from "@/features/writing/components/writing-editor";

export default async function WritingPromptPage({
  params,
}: {
  params: Promise<{ promptId: string }>;
}) {
  const { promptId } = await params;
  const prompt = await getWritingPrompt(promptId);
  if (!prompt || prompt.status !== "PUBLISHED") notFound();

  return (
    <WritingEditor
      promptId={prompt.id}
      title={prompt.title}
      promptText={prompt.prompt}
      imageUrl={prompt.imageUrl}
      minWords={prompt.minWords}
    />
  );
}
