"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { submitWriting } from "@/server/actions/writing";

function useElapsedSeconds() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const label = `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
  return { seconds, label };
}

export function WritingEditor({
  promptId,
  title,
  promptText,
  imageUrl,
  minWords,
}: {
  promptId: string;
  title: string;
  promptText: string;
  imageUrl: string | null;
  minWords: number;
}) {
  const router = useRouter();
  const storageKey = `bandora-writing-draft-${promptId}`;
  // Lazy initializer restores any draft during the client render (including
  // hydration) instead of a separate mount effect.
  const [content, setContent] = useState(() =>
    typeof window === "undefined" ? "" : (window.localStorage.getItem(storageKey) ?? ""),
  );
  const [focusMode, setFocusMode] = useState(false);
  const [submitting, startTransition] = useTransition();
  const { seconds, label } = useElapsedSeconds();

  useEffect(() => {
    const id = setTimeout(() => window.localStorage.setItem(storageKey, content), 400);
    return () => clearTimeout(id);
  }, [content, storageKey]);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const meetsMinWords = wordCount >= minWords;

  function handleSubmit() {
    startTransition(async () => {
      const result = await submitWriting(promptId, content, seconds);
      if (!result.ok) {
        const { toast } = await import("sonner");
        toast.error(result.error);
        return;
      }
      window.localStorage.removeItem(storageKey);
      router.push(`/practice/writing/feedback/${result.submissionId}`);
    });
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-3 sm:px-6">
        <p className="font-medium">{title}</p>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="gap-1.5">
            <Clock className="size-3.5" /> {label}
          </Badge>
          <Button size="icon" variant="ghost" onClick={() => setFocusMode((v) => !v)}>
            {focusMode ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={submitting || wordCount === 0}>
            {submitting ? "Evaluating…" : "Submit"}
          </Button>
        </div>
      </header>

      <div className={cn("grid flex-1 gap-6 p-4 sm:p-6", !focusMode && "lg:grid-cols-2")}>
        {!focusMode && (
          <div className="rounded-lg border border-border p-5">
            <h2 className="font-semibold">Prompt</h2>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
              {promptText}
            </p>
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="Writing task visual" className="mt-4 rounded-md border" />
            )}
          </div>
        )}

        <div className={cn("flex flex-col gap-3", focusMode && "mx-auto w-full max-w-3xl")}>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing your response…"
            className="min-h-[50vh] flex-1 resize-none text-base leading-relaxed"
          />
          <div className="flex items-center justify-between text-sm">
            <span
              className={cn(
                "font-medium",
                meetsMinWords ? "text-primary" : "text-muted-foreground",
              )}
            >
              {wordCount} / {minWords} words
            </span>
            <span className="text-muted-foreground">Autosaved</span>
          </div>
        </div>
      </div>
    </div>
  );
}
