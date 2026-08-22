"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { reviewVocabularyWord } from "@/server/actions/vocabulary";
import type { ReviewQuality } from "@/lib/spaced-repetition";

type WordCard = {
  id: string;
  word: string;
  partOfSpeech: string;
  pronunciation: string | null;
  meaning: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
};

const QUALITY_BASE: { value: ReviewQuality; label: string }[] = [
  { value: "again", label: "Again" },
  { value: "hard", label: "Hard" },
  { value: "good", label: "Good" },
  { value: "easy", label: "Easy" },
];
const QUALITY_OPTIONS: { value: ReviewQuality; label: string; variant: "outline" | "default" }[] =
  QUALITY_BASE.map((o) => ({ ...o, variant: o.value === "again" ? "outline" : "default" }));

export function FlashcardReview({ words }: { words: WordCard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [pending, startTransition] = useTransition();
  const [doneCount, setDoneCount] = useState(0);

  const current = words[index];

  function handleRate(quality: ReviewQuality) {
    if (!current) return;
    startTransition(() => {
      reviewVocabularyWord(current.id, quality);
    });
    setDoneCount((c) => c + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  if (!current) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <CheckCircle2 className="size-10 text-primary" />
          <p className="font-medium">
            {doneCount > 0 ? `Reviewed ${doneCount} words.` : "No words due for review."}
          </p>
          <p className="text-sm text-muted-foreground">Come back later for more, or browse all words.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {index + 1} of {words.length}
      </p>
      <Card className="min-h-72">
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <Badge variant="secondary">{current.partOfSpeech}</Badge>
          <h2 className="text-3xl font-semibold">{current.word}</h2>
          {current.pronunciation && (
            <p className="text-muted-foreground">{current.pronunciation}</p>
          )}

          {flipped ? (
            <div className="mt-4 w-full max-w-md space-y-3 border-t border-border pt-4 text-left">
              <p className="text-sm">
                <span className="font-medium">Meaning: </span>
                {current.meaning}
              </p>
              <p className="text-sm text-muted-foreground italic">&ldquo;{current.example}&rdquo;</p>
              {current.synonyms.length > 0 && (
                <p className="text-sm">
                  <span className="font-medium">Synonyms: </span>
                  {current.synonyms.join(", ")}
                </p>
              )}
              {current.antonyms.length > 0 && (
                <p className="text-sm">
                  <span className="font-medium">Antonyms: </span>
                  {current.antonyms.join(", ")}
                </p>
              )}
            </div>
          ) : (
            <Button variant="outline" className="mt-4" onClick={() => setFlipped(true)}>
              Show answer
            </Button>
          )}
        </CardContent>
      </Card>

      {flipped && (
        <div className="grid grid-cols-4 gap-2">
          {QUALITY_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              variant={opt.variant}
              disabled={pending}
              onClick={() => handleRate(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
