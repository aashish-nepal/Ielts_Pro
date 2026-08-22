import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getGrammarLessonBySlug } from "@/server/db/queries/grammar";
import { Badge } from "@/components/ui/badge";

export default async function GrammarLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireOnboardedUser();
  const { slug } = await params;
  const lesson = await getGrammarLessonBySlug(slug);
  if (!lesson || lesson.status !== "PUBLISHED") notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href="/grammar"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> All lessons
      </Link>
      <div>
        <Badge variant="secondary">{lesson.category}</Badge>
        <h1 className="mt-2 text-2xl font-semibold">{lesson.title}</h1>
      </div>
      <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
        {lesson.content}
      </div>
    </div>
  );
}
