"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Check, Headphones, BookOpen, PenLine, Mic, BookMarked, SpellCheck2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { updateStudyTaskStatus } from "@/server/actions/study-tasks";
import { cn } from "@/lib/utils";

const SKILL_ICON: Record<string, typeof Headphones> = {
  LISTENING: Headphones,
  READING: BookOpen,
  WRITING: PenLine,
  SPEAKING: Mic,
  VOCABULARY: BookMarked,
  GRAMMAR: SpellCheck2,
};

const SKILL_LINK: Record<string, string> = {
  LISTENING: "/practice/listening",
  READING: "/practice/reading",
  WRITING: "/practice/writing",
  SPEAKING: "/practice/speaking",
  VOCABULARY: "/vocabulary",
  GRAMMAR: "/grammar",
};

type Task = {
  id: string;
  title: string;
  skill: string;
  durationMins: number;
  status: string;
  writingPromptId?: string | null;
  test?: { slug: string } | null;
  grammarLesson?: { slug: string } | null;
};

function taskLink(task: Task): string {
  if (task.skill === "WRITING" && task.writingPromptId) {
    return `/practice/writing/${task.writingPromptId}`;
  }
  if ((task.skill === "READING" || task.skill === "LISTENING") && task.test) {
    return `/practice/${task.skill.toLowerCase()}/${task.test.slug}`;
  }
  if (task.skill === "GRAMMAR" && task.grammarLesson) {
    return `/grammar/${task.grammarLesson.slug}`;
  }
  return SKILL_LINK[task.skill] ?? "/dashboard";
}

export function TodaysPlan({ tasks }: { tasks: Task[] }) {
  const [isPending, startTransition] = useTransition();

  if (tasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recommended today</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No tasks scheduled for today yet.
          </p>
          <Button className="mt-3" asChild>
            <Link href="/study-plan">Open study plan</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recommended today</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {tasks.map((task) => {
          const Icon = SKILL_ICON[task.skill] ?? BookOpen;
          const done = task.status === "COMPLETED";
          return (
            <div
              key={task.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3",
                done ? "border-border/50 bg-muted/30" : "border-border",
              )}
            >
              <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Icon className="size-4" />
              </div>
              <div className="flex-1">
                <p className={cn("text-sm font-medium", done && "text-muted-foreground line-through")}>
                  {task.title}
                </p>
                <p className="text-xs text-muted-foreground">{task.durationMins} min</p>
              </div>
              {done ? (
                <Check className="size-5 text-primary" />
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" asChild>
                    <Link href={taskLink(task)}>Start</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(() => {
                        updateStudyTaskStatus(task.id, "COMPLETED");
                      })
                    }
                  >
                    Mark done
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
