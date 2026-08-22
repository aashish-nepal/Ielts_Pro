"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { listeningBand, readingBand, overallBand } from "@/lib/band-calculator";
import { bandOptions } from "@/lib/validation/onboarding";

export function BandCalculatorTool() {
  const [listeningRaw, setListeningRaw] = useState(30);
  const [readingModule, setReadingModule] = useState<"ACADEMIC" | "GENERAL_TRAINING">(
    "ACADEMIC",
  );
  const [readingRaw, setReadingRaw] = useState(30);
  const [writing, setWriting] = useState(6.5);
  const [speaking, setSpeaking] = useState(6.5);

  const listening = useMemo(() => listeningBand(listeningRaw), [listeningRaw]);
  const reading = useMemo(
    () => readingBand(readingRaw, readingModule),
    [readingRaw, readingModule],
  );
  const overall = useMemo(
    () => overallBand({ listening, reading, writing, speaking }),
    [listening, reading, writing, speaking],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Enter your scores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Listening — raw score (0–40)</Label>
              <Input
                type="number"
                min={0}
                max={40}
                value={listeningRaw}
                onChange={(e) => setListeningRaw(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Reading module</Label>
              <Select
                value={readingModule}
                onValueChange={(v) => setReadingModule(v as typeof readingModule)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACADEMIC">Academic</SelectItem>
                  <SelectItem value="GENERAL_TRAINING">General Training</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Reading — raw score (0–40)</Label>
              <Input
                type="number"
                min={0}
                max={40}
                value={readingRaw}
                onChange={(e) => setReadingRaw(Number(e.target.value))}
              />
            </div>
            <div />
            <div className="space-y-1.5">
              <Label>Writing band</Label>
              <Select value={String(writing)} onValueChange={(v) => setWriting(Number(v))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bandOptions.map((b) => (
                    <SelectItem key={b} value={String(b)}>
                      {b.toFixed(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Speaking band</Label>
              <Select value={String(speaking)} onValueChange={(v) => setSpeaking(Number(v))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bandOptions.map((b) => (
                    <SelectItem key={b} value={String(b)}>
                      {b.toFixed(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Estimated result</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-primary/5 p-5 text-center">
            <p className="text-sm text-muted-foreground">Overall band</p>
            <p className="mt-1 font-mono text-5xl font-semibold tabular-nums text-primary">
              {overall.toFixed(1)}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              ["Listening", listening],
              ["Reading", reading],
              ["Writing", writing],
              ["Speaking", speaking],
            ].map(([label, score]) => (
              <div key={label as string} className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="font-mono text-lg font-semibold tabular-nums">
                  {(score as number).toFixed(1)}
                </p>
              </div>
            ))}
          </div>
          <Badge variant="secondary" className="mt-5 w-full justify-center py-2 text-center">
            Approximate — not an official IELTS score
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
