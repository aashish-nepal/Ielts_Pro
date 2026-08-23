import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getContentOverview } from "@/server/db/queries/admin";
import { ContentToggleRow } from "@/features/admin/components/content-toggle-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin — Content" };

export default async function AdminContentPage() {
  const {
    tests,
    questions,
    writingPrompts,
    speakingPrompts,
    vocabularyWords,
    grammarLessons,
    blogPosts,
    vocabularyWordItems,
    grammarLessonItems,
  } = await getContentOverview();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Content</h1>
        <p className="text-muted-foreground">
          {questions} questions · {vocabularyWords} vocabulary words · {grammarLessons} grammar
          lessons published.
        </p>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Tests</CardTitle>
          <Button size="sm" variant="outline" asChild>
            <Link href="/admin/content/new-test">
              <Plus className="size-4" /> New test
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {tests.map((t) => (
            <ContentToggleRow
              key={t.id}
              kind="test"
              id={t.id}
              title={t.title}
              subtitle={t.slug}
              status={t.status}
              needsAudio={t.needsAudio}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Writing prompts</CardTitle>
          <Button size="sm" variant="outline" asChild>
            <Link href="/admin/content/new-writing-prompt">
              <Plus className="size-4" /> New prompt
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {writingPrompts.map((p) => (
            <ContentToggleRow
              key={p.id}
              kind="writingPrompt"
              id={p.id}
              title={p.title}
              subtitle={p.type}
              status={p.status}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Speaking prompts</CardTitle>
          <Button size="sm" variant="outline" asChild>
            <Link href="/admin/content/new-speaking-prompt">
              <Plus className="size-4" /> New prompt
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {speakingPrompts.map((p) => (
            <ContentToggleRow
              key={p.id}
              kind="speakingPrompt"
              id={p.id}
              title={p.topic}
              subtitle={p.part}
              status={p.status}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vocabulary words</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {vocabularyWordItems.length === 0 && (
            <p className="text-sm text-muted-foreground">No vocabulary words yet.</p>
          )}
          {vocabularyWordItems.map((w) => (
            <ContentToggleRow
              key={w.id}
              kind="vocabularyWord"
              id={w.id}
              title={w.word}
              subtitle={`${w.partOfSpeech} · ${w.difficulty}`}
              status={w.status}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grammar lessons</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {grammarLessonItems.length === 0 && (
            <p className="text-sm text-muted-foreground">No grammar lessons yet.</p>
          )}
          {grammarLessonItems.map((l) => (
            <ContentToggleRow
              key={l.id}
              kind="grammarLesson"
              id={l.id}
              title={l.title}
              subtitle={l.category}
              status={l.status}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Blog posts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {blogPosts.length === 0 && (
            <p className="text-sm text-muted-foreground">No blog posts yet.</p>
          )}
          {blogPosts.map((p) => (
            <ContentToggleRow key={p.id} kind="blogPost" id={p.id} title={p.title} status={p.status} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
