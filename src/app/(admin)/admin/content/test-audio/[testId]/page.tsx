import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getTestAudioRows } from "@/server/db/queries/admin";
import { TestAudioRow } from "@/features/admin/components/test-audio-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin — Test Audio" };

export default async function TestAudioPage({
  params,
}: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = await params;
  const test = await getTestAudioRows(testId);
  if (!test) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/admin/content"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Back to content
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{test.title}</h1>
        <p className="text-muted-foreground">
          Upload audio for each section before this test can be published.
        </p>
      </div>

      {test.sections.map((section) => (
        <Card key={section.id}>
          <CardHeader>
            <CardTitle>{section.title || section.skill}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {section.audios.length === 0 && (
              <p className="text-sm text-muted-foreground">
                This section has no audio tracks.
              </p>
            )}
            {section.audios.map((audio) => (
              <TestAudioRow key={audio.id} audioId={audio.id} title={audio.title} url={audio.url} />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
