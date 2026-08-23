import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTestByIdForEdit, serializeTestForEditJson } from "@/server/db/queries/tests";
import { NewTestForm } from "@/features/admin/components/new-test-form";

export const metadata: Metadata = { title: "Admin — Edit Test" };

export default async function EditTestPage({
  params,
}: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = await params;
  const test = await getTestByIdForEdit(testId);
  if (!test) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit test</h1>
        <p className="text-muted-foreground">{test.title}</p>
      </div>
      <NewTestForm testId={test.id} initialJson={JSON.stringify(serializeTestForEditJson(test), null, 2)} />
    </div>
  );
}
