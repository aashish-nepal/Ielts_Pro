"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { submitRewriteChallenge } from "@/server/actions/writing";

export function RewriteChallenge({
  weakness,
  originalText,
  instruction,
}: {
  weakness: string;
  originalText: string;
  instruction: string;
}) {
  const [revision, setRevision] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    feedback: string;
    isImprovement: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const res = await submitRewriteChallenge({
        weakness,
        originalText,
        instruction,
        studentRevision: revision,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResult({ feedback: res.feedback ?? "", isImprovement: res.isImprovement ?? false });
    });
  }

  return (
    <div className="rounded-lg border border-border p-4">
      <Badge variant="secondary">{weakness}</Badge>
      <p className="mt-2 text-sm text-muted-foreground">Original</p>
      <p className="text-sm">{originalText}</p>
      <p className="mt-3 text-sm font-medium">{instruction}</p>

      {!result ? (
        <div className="mt-3 space-y-2">
          <Textarea
            value={revision}
            onChange={(e) => setRevision(e.target.value)}
            placeholder="Rewrite the sentence…"
            className="min-h-20"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button size="sm" onClick={handleSubmit} disabled={pending || !revision.trim()}>
            {pending ? "Checking…" : "Check my revision"}
          </Button>
        </div>
      ) : (
        <div className="mt-3 space-y-2 rounded-md bg-muted/60 p-3">
          <p className="text-sm font-medium">Improved</p>
          <p className="text-sm">{revision}</p>
          <div className="flex items-start gap-2 pt-2">
            {result.isImprovement ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            ) : (
              <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            )}
            <p className="text-sm text-foreground/90">
              <span className="font-medium">Why: </span>
              {result.feedback}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
