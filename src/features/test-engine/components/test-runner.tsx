"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Flag, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { QuestionRenderer, type QuestionView } from "./question-renderer";
import { QuestionNavigator } from "./question-navigator";
import { AudioPlayer } from "./audio-player";
import { useCountdown } from "@/hooks/use-countdown";
import { useKeyedDebouncedCallback } from "@/hooks/use-debounced-callback";
import { saveAnswer, submitAttempt } from "@/server/actions/test-attempts";

type PassageView = { id: string; title: string; body: string };
type AudioView = { id: string; title: string; url: string };

type FlatQuestion = QuestionView & { passageId: string | null; audioId: string | null };

export function TestRunner({
  testTitle,
  attemptId,
  durationMins,
  skill,
  passages,
  audios,
  questions,
  initialAnswers,
}: {
  testTitle: string;
  attemptId: string;
  durationMins: number;
  skill: "READING" | "LISTENING";
  passages: PassageView[];
  audios: AudioView[];
  questions: FlatQuestion[];
  initialAnswers: Record<string, string>;
}) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [submitting, startSubmitTransition] = useTransition();

  const debouncedSave = useKeyedDebouncedCallback(
    (questionId: string, value: string, isFlagged: boolean) => {
      saveAnswer(attemptId, questionId, value, isFlagged);
    },
    500,
  );

  const currentQuestion = questions[currentIndex];
  const currentPassage = useMemo(
    () => passages.find((p) => p.id === currentQuestion?.passageId),
    [passages, currentQuestion],
  );
  const currentAudio = useMemo(
    () => audios.find((a) => a.id === currentQuestion?.audioId),
    [audios, currentQuestion],
  );

  function handleAnswerChange(value: string) {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    debouncedSave(currentQuestion.id, value, flagged[currentQuestion.id] ?? false);
  }

  function toggleFlag() {
    if (!currentQuestion) return;
    const next = !(flagged[currentQuestion.id] ?? false);
    setFlagged((prev) => ({ ...prev, [currentQuestion.id]: next }));
    saveAnswer(attemptId, currentQuestion.id, answers[currentQuestion.id] ?? "", next);
  }

  function handleSubmit() {
    startSubmitTransition(async () => {
      // Any per-question autosave may still be sitting in its debounce
      // window — flush every answer directly so submission always scores
      // exactly what's on screen, regardless of debounce timing.
      await Promise.all(
        Object.entries(answers).map(([questionId, value]) =>
          saveAnswer(attemptId, questionId, value, flagged[questionId] ?? false),
        ),
      );

      const result = await submitAttempt(attemptId);
      if (result.ok) {
        router.push(`/practice/${skill.toLowerCase()}/results/${attemptId}`);
      }
    });
  }

  const { secondsLeft, label } = useCountdown(durationMins * 60, handleSubmit);
  const lowTime = secondsLeft < 120;

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  if (!currentQuestion) return null;

  const answeredFlags = questions.map((q) => Boolean(answers[q.id]));
  const flaggedFlags = questions.map((q) => Boolean(flagged[q.id]));

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-border/60 bg-background px-4 py-3 sm:px-6">
        <p className="font-medium">{testTitle}</p>
        <div className="flex items-center gap-3">
          <Badge variant={lowTime ? "destructive" : "outline"} className="gap-1.5">
            <Clock className="size-3.5" /> {label}
          </Badge>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Submit this test?</AlertDialogTitle>
                <AlertDialogDescription>
                  You&rsquo;ve answered {answeredFlags.filter(Boolean).length} of{" "}
                  {questions.length} questions. You won&rsquo;t be able to change your
                  answers after submitting.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep working</AlertDialogCancel>
                <AlertDialogAction onClick={handleSubmit}>Submit</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="grid flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-2">
        <div className="lg:sticky lg:top-6 lg:h-fit lg:max-h-[75vh] lg:overflow-y-auto">
          {skill === "READING" && currentPassage && (
            <div className="rounded-lg border border-border p-5">
              <h2 className="font-semibold">{currentPassage.title}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                {currentPassage.body}
              </div>
            </div>
          )}
          {skill === "LISTENING" && currentAudio && (
            <AudioPlayer src={currentAudio.url} title={currentAudio.title} />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Question {currentIndex + 1} of {questions.length}
            </p>
            <Button variant="ghost" size="sm" onClick={toggleFlag} className="gap-1.5">
              <Flag
                className={
                  flagged[currentQuestion.id] ? "size-4 fill-amber-500 text-amber-500" : "size-4"
                }
              />
              {flagged[currentQuestion.id] ? "Flagged" : "Flag"}
            </Button>
          </div>

          <QuestionRenderer
            question={currentQuestion}
            value={answers[currentQuestion.id] ?? ""}
            onChange={handleAnswerChange}
          />

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={currentIndex === questions.length - 1}
            >
              Next
            </Button>
          </div>

          <div className="mt-2">
            <p className="mb-2 text-xs font-medium text-muted-foreground">All questions</p>
            <QuestionNavigator
              total={questions.length}
              currentIndex={currentIndex}
              answered={answeredFlags}
              flagged={flaggedFlags}
              onJump={setCurrentIndex}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
