import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RetrySpeakingButton } from "./retry-speaking-button";

type Evaluation = {
  fluencyScore: number;
  lexicalScore: number;
  grammarScore: number;
  pronunciationScore: number;
  overallBand: number;
  strengths: string[];
  weaknesses: string[];
  feedback: unknown;
};

type ResponseRecord = { part: string; question: string; transcript: string };

const PART_LABEL: Record<string, string> = {
  PART_1: "Part 1",
  PART_2: "Part 2",
  PART_3: "Part 3",
};

export function SpeakingResults({
  responses,
  evaluation,
  sessionId,
}: {
  responses: ResponseRecord[];
  evaluation: Evaluation | null;
  sessionId: string;
}) {
  if (!evaluation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <AlertCircle className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-4 text-xl font-semibold">Evaluation unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          We couldn&rsquo;t evaluate your speaking session right now. Your responses were
          saved — you can retry the evaluation.
        </p>
        <div className="mt-6">
          <RetrySpeakingButton sessionId={sessionId} />
        </div>
      </div>
    );
  }

  const feedback = evaluation.feedback as {
    fluencyNotes: string;
    vocabularyNotes: string;
    grammarCorrections: { original: string; suggestion: string }[];
    pronunciationNotes: string;
    modelAnswer: { question: string; answer: string };
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Speaking test — AI feedback</h1>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Estimated overall band</p>
            <p className="font-mono text-4xl font-semibold tabular-nums text-primary">
              {evaluation.overallBand.toFixed(1)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Fluency & Coherence", evaluation.fluencyScore],
              ["Lexical Resource", evaluation.lexicalScore],
              ["Grammar Range", evaluation.grammarScore],
              ["Pronunciation", evaluation.pronunciationScore],
            ].map(([label, score]) => (
              <div key={label as string} className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="font-mono text-lg font-semibold tabular-nums">
                  {(score as number).toFixed(1)}
                </p>
              </div>
            ))}
          </div>
          <Badge variant="secondary" className="w-fit">
            AI-estimated score for preparation purposes — not an official IELTS result.
          </Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Strengths &amp; weaknesses</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">Strengths</p>
            <ul className="space-y-1.5 text-sm text-foreground/90">
              {evaluation.strengths.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-destructive">Weaknesses</p>
            <ul className="space-y-1.5 text-sm text-foreground/90">
              {evaluation.weaknesses.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed feedback</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            <span className="font-medium">Fluency: </span>
            {feedback.fluencyNotes}
          </p>
          <p>
            <span className="font-medium">Vocabulary: </span>
            {feedback.vocabularyNotes}
          </p>
          <p>
            <span className="font-medium">Pronunciation: </span>
            {feedback.pronunciationNotes}
          </p>
          {feedback.grammarCorrections?.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="font-medium">Grammar corrections</p>
              {feedback.grammarCorrections.map((c, i) => (
                <div key={i} className="rounded-md border border-border p-3">
                  <p className="text-muted-foreground line-through">{c.original}</p>
                  <p className="mt-1 font-medium text-primary">{c.suggestion}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {feedback.modelAnswer && (
        <Card>
          <CardHeader>
            <CardTitle>Model answer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">{feedback.modelAnswer.question}</p>
            <p className="mt-2 rounded-md bg-muted/60 p-3 text-sm">{feedback.modelAnswer.answer}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {responses.map((r, i) => (
            <div key={i} className="text-sm">
              <Badge variant="outline" className="mb-1">
                {PART_LABEL[r.part] ?? r.part}
              </Badge>
              <p className="font-medium">{r.question}</p>
              <p className="text-muted-foreground">{r.transcript || "(no transcript captured)"}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
