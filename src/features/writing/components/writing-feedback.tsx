import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RewriteChallenge } from "./rewrite-challenge";
import { RetryEvaluationButton } from "./retry-evaluation-button";

type Evaluation = {
  taskResponseScore: number;
  coherenceScore: number;
  lexicalScore: number;
  grammarScore: number;
  overallBand: number;
  strengths: string[];
  weaknesses: string[];
  feedback: unknown;
};

export function WritingFeedback({
  promptTitle,
  wordCount,
  evaluation,
  submissionId,
}: {
  promptTitle: string;
  wordCount: number;
  evaluation: Evaluation | null;
  submissionId: string;
}) {
  if (!evaluation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <AlertCircle className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-4 text-xl font-semibold">Evaluation unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          We couldn&rsquo;t evaluate your response right now. Your {wordCount}-word submission
          was saved — you can retry the evaluation.
        </p>
        <div className="mt-6">
          <RetryEvaluationButton submissionId={submissionId} />
        </div>
      </div>
    );
  }

  const feedback = evaluation.feedback as {
    paragraphFeedback: { paragraphIndex: number; comment: string }[];
    sentenceCorrections: { original: string; suggestion: string; explanation: string }[];
    improvementChallenges: { weakness: string; originalText: string; instruction: string }[];
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">{promptTitle} — AI feedback</h1>
      </div>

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
              ["Task Response", evaluation.taskResponseScore],
              ["Coherence & Cohesion", evaluation.coherenceScore],
              ["Lexical Resource", evaluation.lexicalScore],
              ["Grammar Range", evaluation.grammarScore],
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

      {feedback.paragraphFeedback?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Paragraph-level feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {feedback.paragraphFeedback.map((p, i) => (
              <p key={i} className="rounded-md bg-muted/60 p-3 text-sm">
                <span className="font-medium">Paragraph {p.paragraphIndex}: </span>
                {p.comment}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      {feedback.sentenceCorrections?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Sentence-level corrections</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feedback.sentenceCorrections.map((c, i) => (
              <div key={i} className="rounded-md border border-border p-3 text-sm">
                <p className="text-muted-foreground line-through">{c.original}</p>
                <p className="mt-1 font-medium text-primary">{c.suggestion}</p>
                <p className="mt-1 text-foreground/80">{c.explanation}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {feedback.improvementChallenges?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Improve your essay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feedback.improvementChallenges.map((c, i) => (
              <RewriteChallenge
                key={i}
                weakness={c.weakness}
                originalText={c.originalText}
                instruction={c.instruction}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
