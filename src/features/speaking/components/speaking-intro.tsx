"use client";

import { useState } from "react";
import { Mic, Clock, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SpeakingRunner } from "./speaking-runner";

type PromptSummary = { id: string; followUps: string[] } | null;
type CueCardPrompt = { id: string; cueCardText: string | null } | null;

export function SpeakingIntro({
  part1,
  part2,
  part3,
}: {
  part1: PromptSummary;
  part2: CueCardPrompt;
  part3: PromptSummary;
}) {
  const [started, setStarted] = useState(false);

  if (started) {
    return <SpeakingRunner part1={part1} part2={part2} part3={part3} />;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-16 sm:px-6">
      <div className="text-center">
        <Mic className="mx-auto size-10 text-primary" />
        <h1 className="mt-3 text-2xl font-semibold">AI Speaking Examiner</h1>
        <p className="mt-2 text-muted-foreground">
          A realistic 3-part speaking test. Your microphone will be used to record and
          transcribe your answers.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-3 text-sm">
          <div className="flex gap-3">
            <MessageSquare className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Part 1 &amp; 3: short questions, answered one at a time.</span>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Part 2: 60 seconds to prepare, then up to 2 minutes to speak.</span>
          </div>
          <div className="flex gap-3">
            <Mic className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>You&rsquo;ll be asked for microphone permission when you start.</span>
          </div>
        </CardContent>
      </Card>

      <Button size="lg" className="w-full" onClick={() => setStarted(true)}>
        Start speaking test
      </Button>
    </div>
  );
}
