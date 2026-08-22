import type { Metadata } from "next";
import { NewSpeakingPromptForm } from "@/features/admin/components/new-speaking-prompt-form";

export const metadata: Metadata = { title: "Admin — New Speaking Prompt" };

export default function NewSpeakingPromptPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">New speaking prompt</h1>
        <p className="text-muted-foreground">Created as a draft — publish it from the content list.</p>
      </div>
      <NewSpeakingPromptForm />
    </div>
  );
}
