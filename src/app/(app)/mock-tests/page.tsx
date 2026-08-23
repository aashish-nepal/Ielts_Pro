import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, BookOpen, PenLine, Mic, ArrowRight } from "lucide-react";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getDashboardData } from "@/server/db/queries/dashboard";
import { getDailyPracticeSet } from "@/server/db/queries/practice-sets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Mock Tests" };

const SKILLS = [
  { key: "LISTENING", label: "Listening", icon: Headphones, href: "/practice/listening" },
  { key: "READING", label: "Reading", icon: BookOpen, href: "/practice/reading" },
  { key: "WRITING", label: "Writing", icon: PenLine, href: "/practice/writing" },
  { key: "SPEAKING", label: "Speaking", icon: Mic, href: "/practice/speaking" },
] as const;

export default async function MockTestsPage() {
  const user = await requireOnboardedUser();
  const { skillScores } = await getDashboardData(user.id);
  const [academicSet, generalSet] = await Promise.all([
    getDailyPracticeSet(user.id, "ACADEMIC"),
    getDailyPracticeSet(user.id, "GENERAL_TRAINING"),
  ]);

  const scored = Object.values(skillScores).filter((v): v is number => v !== null);
  const overall =
    scored.length === 4
      ? Math.round((scored.reduce((a, b) => a + b, 0) / 4) * 2) / 2
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Full mock test</h1>
        <p className="text-muted-foreground">
          Complete all four skills to get a combined estimated overall band — just like the
          real exam.
        </p>
      </div>

      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Combined estimated band</p>
            <p className="text-4xl font-semibold text-primary">
              {overall !== null ? overall.toFixed(1) : "—"}
            </p>
          </div>
          <Badge variant="secondary">
            {scored.length}/4 skills completed
          </Badge>
        </CardContent>
      </Card>

      {(academicSet || generalSet) && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Today&rsquo;s practice sets</h2>
            <p className="text-sm text-muted-foreground">
              Fresh Reading, Listening, Writing, and Speaking practice for each module.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {academicSet && <PracticeSetCard title="Academic" set={academicSet} />}
            {generalSet && <PracticeSetCard title="General Training" set={generalSet} />}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {SKILLS.map((s) => {
          const score = skillScores[s.key];
          return (
            <Card key={s.key}>
              <CardContent className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="size-5" />
                  </div>
                  <div>
                    <p className="font-medium">{s.label}</p>
                    <p className="text-sm text-muted-foreground">
                      {score !== null ? `Band ${score.toFixed(1)}` : "Not attempted"}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={s.href}>
                    {score !== null ? "Retake" : "Start"} <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function PracticeSetCard({
  title,
  set,
}: {
  title: string;
  set: NonNullable<Awaited<ReturnType<typeof getDailyPracticeSet>>>;
}) {
  const items = [
    { icon: BookOpen, label: set.readingTest.title, href: `/practice/reading/${set.readingTest.slug}` },
    {
      icon: Headphones,
      label: set.listeningTest.title,
      href: `/practice/listening/${set.listeningTest.slug}`,
    },
    { icon: PenLine, label: set.writingPrompt.title, href: `/practice/writing/${set.writingPrompt.id}` },
    { icon: Mic, label: set.speakingPrompt.topic, href: "/practice/speaking" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5 text-sm hover:bg-accent"
          >
            <span className="flex min-w-0 items-center gap-2">
              <item.icon className="size-4 shrink-0 text-primary" />
              <span className="truncate">{item.label}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
