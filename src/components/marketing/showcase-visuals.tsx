import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mic, Flame, Trophy, Sparkles } from "lucide-react";

export function WritingVisual() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
      <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <Sparkles className="size-4 text-primary" /> Improve your essay
      </div>

      <div className="mt-4 rounded-lg border border-border/70 p-3">
        <p className="text-xs text-muted-foreground">Original</p>
        <p className="mt-1 text-sm text-foreground/80">
          &ldquo;Many people think that this is a good thing.&rdquo;
        </p>
      </div>

      <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
        <p className="text-xs text-primary">Improved</p>
        <p className="mt-1 text-sm text-foreground">
          &ldquo;A growing number of researchers argue that this trend benefits society
          overall.&rdquo;
        </p>
      </div>

      <div className="mt-3 rounded-lg bg-muted/60 p-3">
        <p className="text-xs font-medium text-muted-foreground">Why it&rsquo;s better</p>
        <p className="mt-1 text-sm text-foreground/90">
          Replaces vague, repeated vocabulary (&ldquo;many people think&rdquo;) with a
          more precise, academic phrase — raising Lexical Resource.
        </p>
      </div>
    </div>
  );
}

export function SpeakingVisual() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">Part 2 · Cue Card</p>
        <Badge variant="outline" className="gap-1.5">
          <Mic className="size-3" /> Recording
        </Badge>
      </div>
      <p className="mt-4 text-sm text-foreground/90">
        &ldquo;Describe a skill you would like to learn. You should say: what it is, how
        you would learn it, how long it would take, and explain why you want to learn
        it.&rdquo;
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          ["Fluency & Coherence", 6.5],
          ["Lexical Resource", 7],
          ["Grammar Range", 6.5],
          ["Pronunciation", 7],
        ].map(([label, score]) => (
          <div key={label as string} className="rounded-lg border border-border/70 p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 text-lg font-semibold">{score}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudyPlanVisual() {
  const tasks = [
    { day: "Monday", task: "Reading — Matching Headings", mins: 30, done: true },
    { day: "Monday", task: "Vocabulary review", mins: 15, done: true },
    { day: "Tuesday", task: "Writing Task 2 practice", mins: 40, done: false },
    { day: "Tuesday", task: "Grammar — Conditionals", mins: 20, done: false },
  ];
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
      <p className="text-sm font-medium text-muted-foreground">This week</p>
      <ul className="mt-4 space-y-2.5">
        {tasks.map((t, i) => (
          <li
            key={i}
            className="flex items-center justify-between rounded-lg border border-border/70 p-3"
          >
            <div>
              <p className="text-xs text-muted-foreground">{t.day}</p>
              <p className="text-sm font-medium">{t.task}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{t.mins} min</span>
              <span
                className={`size-2.5 rounded-full ${t.done ? "bg-primary" : "bg-muted-foreground/30"}`}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgressVisual() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">Overall band</p>
        <Badge className="gap-1.5 bg-primary/10 text-primary hover:bg-primary/10">
          <Trophy className="size-3" /> +1.0 in 14 days
        </Badge>
      </div>
      <p className="mt-1 text-3xl font-semibold">6.5 → 7.5</p>

      <div className="mt-5 space-y-3">
        {[
          ["Listening", 7],
          ["Reading", 7.5],
          ["Writing", 6.5],
          ["Speaking", 7],
        ].map(([label, score]) => (
          <div key={label as string}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{score}</span>
            </div>
            <Progress value={(Number(score) / 9) * 100} />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-sm">
        <Flame className="size-4 text-primary" />
        <span>12-day streak · 2,450 XP</span>
      </div>
    </div>
  );
}
