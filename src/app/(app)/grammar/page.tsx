import type { Metadata } from "next";
import Link from "next/link";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getPublishedGrammarLessons } from "@/server/db/queries/grammar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Grammar" };

export default async function GrammarPage() {
  await requireOnboardedUser();
  const lessons = await getPublishedGrammarLessons();

  const byCategory = lessons.reduce<Record<string, typeof lessons>>((acc, lesson) => {
    (acc[lesson.category] ??= []).push(lesson);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Grammar</h1>
        <p className="text-muted-foreground">Short, focused lessons on the grammar IELTS examiners look for.</p>
      </div>

      {Object.keys(byCategory).length === 0 && (
        <p className="text-sm text-muted-foreground">No grammar lessons are published yet.</p>
      )}

      {Object.entries(byCategory).map(([category, categoryLessons]) => (
        <div key={category}>
          <h2 className="mb-3 text-sm font-medium tracking-wide text-muted-foreground uppercase">
            {category}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {categoryLessons.map((lesson) => (
              <Link key={lesson.id} href={`/grammar/${lesson.slug}`}>
                <Card className="card-hover h-full">
                  <CardContent>
                    <Badge variant="secondary">{lesson.category}</Badge>
                    <p className="mt-2 font-medium">{lesson.title}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
