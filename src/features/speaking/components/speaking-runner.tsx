"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MicTurn } from "./mic-turn";
import { useCountdown } from "@/hooks/use-countdown";
import { submitSpeakingSession, type SpeakingResponseInput } from "@/server/actions/speaking";

type SpeakingPart = "PART_1" | "PART_2" | "PART_3";

type Turn = {
  promptId: string;
  part: SpeakingPart;
  question: string;
  prepSecs?: number;
  maxRecordSecs: number;
};

const PART_LABEL: Record<SpeakingPart, string> = {
  PART_1: "Part 1 — Introduction",
  PART_2: "Part 2 — Cue Card",
  PART_3: "Part 3 — Discussion",
};

function PrepCountdown({ onDone }: { onDone: () => void }) {
  const { label } = useCountdown(60, onDone);
  return (
    <div className="text-center">
      <p className="text-sm text-muted-foreground">Preparation time</p>
      <p className="mt-1 text-4xl font-semibold">{label}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Think about what you&rsquo;ll say. Recording starts automatically.
      </p>
    </div>
  );
}

export function SpeakingRunner({
  part1,
  part2,
  part3,
}: {
  part1: { id: string; followUps: string[] } | null;
  part2: { id: string; cueCardText: string | null } | null;
  part3: { id: string; followUps: string[] } | null;
}) {
  const router = useRouter();
  const [submitting, startTransition] = useTransition();

  const turns = useMemo<Turn[]>(() => {
    const t: Turn[] = [];
    part1?.followUps.forEach((q) =>
      t.push({ promptId: part1.id, part: "PART_1", question: q, maxRecordSecs: 30 }),
    );
    if (part2?.cueCardText) {
      t.push({
        promptId: part2.id,
        part: "PART_2",
        question: part2.cueCardText,
        prepSecs: 60,
        maxRecordSecs: 120,
      });
    }
    part3?.followUps.forEach((q) =>
      t.push({ promptId: part3.id, part: "PART_3", question: q, maxRecordSecs: 45 }),
    );
    return t;
  }, [part1, part2, part3]);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"prep" | "turn" | "review">(
    turns[0]?.prepSecs ? "prep" : "turn",
  );
  const [responses, setResponses] = useState<SpeakingResponseInput[]>([]);

  const currentTurn = turns[index];

  function handleTurnComplete(result: {
    transcript: string;
    audioUrl: string | null;
    durationSecs: number;
  }) {
    const nextResponses = [
      ...responses,
      {
        promptId: currentTurn.promptId,
        part: currentTurn.part,
        question: currentTurn.question,
        ...result,
      },
    ];
    setResponses(nextResponses);

    if (index + 1 < turns.length) {
      const next = turns[index + 1];
      setIndex(index + 1);
      setPhase(next.prepSecs ? "prep" : "turn");
    } else {
      setPhase("review");
    }
  }

  function handleSubmit() {
    startTransition(async () => {
      const result = await submitSpeakingSession(responses);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.push(`/practice/speaking/results/${result.sessionId}`);
    });
  }

  if (turns.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-muted-foreground">
          No speaking prompts are published yet. Check back soon.
        </p>
      </div>
    );
  }

  if (phase === "review") {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold">Review your answers</h1>
        <div className="space-y-3">
          {responses.map((r, i) => (
            <Card key={i}>
              <CardContent>
                <Badge variant="secondary">{PART_LABEL[r.part]}</Badge>
                <p className="mt-2 text-sm font-medium">{r.question}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {r.transcript || "(no transcript captured)"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Button onClick={handleSubmit} disabled={submitting} size="lg">
          {submitting ? "Evaluating…" : "Submit for AI evaluation"}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <Badge variant="secondary">{PART_LABEL[currentTurn.part]}</Badge>
        <p className="text-sm text-muted-foreground">
          Question {index + 1} of {turns.length}
        </p>
      </div>

      <Card>
        <CardContent>
          <p className="text-lg font-medium whitespace-pre-line">{currentTurn.question}</p>
        </CardContent>
      </Card>

      {phase === "prep" ? (
        <PrepCountdown onDone={() => setPhase("turn")} />
      ) : (
        <MicTurn
          key={index}
          maxRecordSecs={currentTurn.maxRecordSecs}
          autoStart={currentTurn.prepSecs !== undefined}
          onComplete={handleTurnComplete}
        />
      )}
    </div>
  );
}
