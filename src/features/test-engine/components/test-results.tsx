import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ResultQuestion = {
  id: string;
  order: number;
  prompt: string;
  userAnswer: string;
  correctAnswerLabel: string;
  isCorrect: boolean | null;
  explanation: string | null;
};

export function TestResults({
  testTitle,
  rawScore,
  totalQuestions,
  estimatedBand,
  questions,
  skillPath,
}: {
  testTitle: string;
  rawScore: number;
  totalQuestions: number;
  estimatedBand: number | null;
  questions: ResultQuestion[];
  skillPath: "reading" | "listening";
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">{testTitle} — results</h1>
      </div>

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Score</p>
            <p className="font-mono text-3xl font-semibold tabular-nums">
              {rawScore} / {totalQuestions}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Estimated band</p>
            <p className="font-mono text-3xl font-semibold tabular-nums text-primary">
              {estimatedBand !== null ? estimatedBand.toFixed(1) : "—"}
            </p>
          </div>
          <Badge variant="secondary" className="sm:col-span-2 w-fit">
            AI-estimated score for preparation purposes — not an official IELTS result.
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Review your answers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {questions.map((q) => (
            <div
              key={q.id}
              className={cn(
                "rounded-lg border p-4",
                q.isCorrect ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5",
              )}
            >
              <div className="flex items-start gap-2">
                {q.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {q.order}. {q.prompt}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your answer: <span className="text-foreground">{q.userAnswer || "—"}</span>
                  </p>
                  {!q.isCorrect && (
                    <p className="text-sm text-muted-foreground">
                      Correct answer:{" "}
                      <span className="text-foreground">{q.correctAnswerLabel}</span>
                    </p>
                  )}
                  {q.explanation && (
                    <p className="mt-2 rounded-md bg-muted/60 p-2 text-sm text-foreground/90">
                      {q.explanation}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button asChild>
        <Link href={`/practice/${skillPath}`}>Back to {skillPath} practice</Link>
      </Button>
    </div>
  );
}
