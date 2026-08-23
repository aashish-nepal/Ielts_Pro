import Link from "next/link";
import { Clock, Type } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TYPE_LABEL: Record<string, string> = {
  ACADEMIC_TASK_1: "Academic Task 1",
  ACADEMIC_TASK_2: "Academic Task 2",
  GENERAL_TASK_1: "General Task 1",
  GENERAL_TASK_2: "General Task 2",
};

type PromptSummary = {
  id: string;
  title: string;
  type: string;
  minWords: number;
};

function PromptCard({ prompt }: { prompt: PromptSummary }) {
  return (
    <Card className="card-hover">
      <CardContent className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{prompt.title}</h3>
          <Badge variant="secondary">{TYPE_LABEL[prompt.type] ?? prompt.type}</Badge>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Type className="size-3.5" /> {prompt.minWords}+ words
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" /> Untimed practice
          </span>
        </div>
        <Button className="mt-4 w-full" asChild>
          <Link href={`/practice/writing/${prompt.id}`}>Start writing</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function TaskColumn({ label, prompts }: { label: string; prompts: PromptSummary[] }) {
  return (
    <div>
      <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </h2>
      <div className="mt-3 space-y-4">
        {prompts.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No {label.toLowerCase()} prompts are published yet.
            </CardContent>
          </Card>
        ) : (
          prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)
        )}
      </div>
    </div>
  );
}

export function WritingPromptList({ prompts }: { prompts: PromptSummary[] }) {
  if (prompts.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No writing prompts are published yet. Check back soon.
        </CardContent>
      </Card>
    );
  }

  const task1Prompts = prompts.filter((p) => p.type.endsWith("TASK_1"));
  const task2Prompts = prompts.filter((p) => p.type.endsWith("TASK_2"));

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <TaskColumn label="Task 1" prompts={task1Prompts} />
      <TaskColumn label="Task 2" prompts={task2Prompts} />
    </div>
  );
}
