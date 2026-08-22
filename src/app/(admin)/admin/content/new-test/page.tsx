import type { Metadata } from "next";
import { NewTestForm } from "@/features/admin/components/new-test-form";

export const metadata: Metadata = { title: "Admin — New Test" };

export default function NewTestPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">New reading/listening test</h1>
        <p className="text-muted-foreground">
          Import a full test — sections, passages or audio, questions, and answers — from JSON.
        </p>
      </div>
      <NewTestForm />
    </div>
  );
}
