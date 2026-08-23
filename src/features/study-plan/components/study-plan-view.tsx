"use client";

import { useTransition } from "react";
import Link from "next/link";
import { format, addDays, isToday, isPast } from "date-fns";
import {
  Check,
  X,
  CalendarClock,
  Headphones,
  BookOpen,
  PenLine,
  Mic,
  BookMarked,
  SpellCheck2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { rescheduleStudyTask, updateStudyTaskStatus } from "@/server/actions/study-tasks";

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
  scheduledFor: Date;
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

export function StudyPlanView({ tasks }: { tasks: Task[] }) {
  const [isPending, startTransition] = useTransition();

  const byDate = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    const key = format(task.scheduledFor, "yyyy-MM-dd");
    (acc[key] ??= []).push(task);
    return acc;
  }, {});

  const dateKeys = Object.keys(byDate).sort();

  if (dateKeys.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No active study plan. Complete onboarding to generate one.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {dateKeys.map((dateKey) => {
        const date = new Date(dateKey);
        const dayTasks = byDate[dateKey];
        return (
          <Card key={dateKey}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {format(date, "EEEE, MMM d")}
                {isToday(date) && <Badge>Today</Badge>}
                {isPast(date) && !isToday(date) && (
                  <Badge variant="outline">Overdue</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {dayTasks.map((task) => {
                const Icon = SKILL_ICON[task.skill] ?? BookOpen;
                const done = task.status === "COMPLETED";
                const skipped = task.status === "SKIPPED";
                return (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3",
                      (done || skipped) && "border-border/50 bg-muted/30",
                    )}
                  >
                    <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          (done || skipped) && "text-muted-foreground line-through",
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{task.durationMins} min</p>
                    </div>
                    {!done && !skipped && (
                      <div className="flex flex-wrap gap-1.5">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={taskLink(task)}>Start</Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={isPending}
                          title="Mark done"
                          onClick={() =>
                            startTransition(() => {
                              updateStudyTaskStatus(task.id, "COMPLETED");
                            })
                          }
                        >
                          <Check className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={isPending}
                          title="Skip"
                          onClick={() =>
                            startTransition(() => {
                              updateStudyTaskStatus(task.id, "SKIPPED");
                            })
                          }
                        >
                          <X className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={isPending}
                          title="Reschedule to tomorrow"
                          onClick={() =>
                            startTransition(() => {
                              rescheduleStudyTask(task.id, addDays(task.scheduledFor, 1).toISOString());
                            })
                          }
                        >
                          <CalendarClock className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
