"use client";

import { useRef, useState, useTransition } from "react";
import { Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { askCoach } from "@/server/actions/coach";
import type { ChatMessage } from "@/services/ai";

const SUGGESTIONS = [
  "How can I improve my writing band?",
  "What should I focus on this week?",
  "Explain the difference between Task Response and Coherence.",
];

export function CoachChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function send(text: string) {
    if (!text.trim() || pending) return;
    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text.trim() }];
    setMessages(nextMessages);
    setInput("");

    startTransition(async () => {
      const result = await askCoach(nextMessages);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: result.reply ?? "" }]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto py-4">
        {messages.length === 0 && (
          <div className="mx-auto max-w-md text-center">
            <Sparkles className="mx-auto size-8 text-primary" />
            <p className="mt-3 font-medium">Ask your AI coach anything</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Grounded in your actual test history and target band.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>
                  {s}
                </Button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <Card
              className={cn(
                "max-w-[80%] border-none py-0 shadow-none",
                m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
              )}
            >
              <CardContent className="p-3 text-sm whitespace-pre-line">{m.content}</CardContent>
            </Card>
          </div>
        ))}

        {pending && (
          <div className="flex justify-start">
            <Card className="border-none bg-muted py-0 shadow-none">
              <CardContent className="p-3 text-sm text-muted-foreground">Thinking…</CardContent>
            </Card>
          </div>
        )}

        {error && <p className="text-center text-sm text-destructive">{error}</p>}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 border-t border-border/60 pt-4">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask a question…"
          className="min-h-12 resize-none"
        />
        <Button size="icon" onClick={() => send(input)} disabled={pending || !input.trim()}>
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
