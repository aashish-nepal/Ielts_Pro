import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, BookOpen, PenLine, Mic, ArrowRight } from "lucide-react";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getDashboardData } from "@/server/db/queries/dashboard";
import { Card, CardContent } from "@/components/ui/card";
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
