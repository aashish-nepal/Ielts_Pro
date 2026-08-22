import type { Metadata } from "next";
import { NewWritingPromptForm } from "@/features/admin/components/new-writing-prompt-form";

export const metadata: Metadata = { title: "Admin — New Writing Prompt" };

export default function NewWritingPromptPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">New writing prompt</h1>
        <p className="text-muted-foreground">Created as a draft — publish it from the content list.</p>
      </div>
      <NewWritingPromptForm />
    </div>
  );
}
