"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { importTest } from "@/server/actions/admin";

const EXAMPLE = {
  title: "Example Reading Test",
  slug: "example-reading-test",
  description: "One short passage with two questions.",
  module: "ACADEMIC",
  difficulty: "band-6-7",
  durationMins: 15,
  isDiagnostic: false,
  sections: [
    {
      skill: "READING",
      order: 1,
      title: "Reading Passage 1",
      instructions: "Read the passage and answer questions 1-2.",
      passages: [{ title: "Passage Title", body: "Passage text goes here...", order: 1 }],
      audios: [],
      questions: [
        {
          type: "TRUE_FALSE_NOT_GIVEN",
          order: 1,
          prompt: "Statement to evaluate.",
          passageIndex: 0,
          options: [
            { label: "True", value: "true" },
            { label: "False", value: "false" },
            { label: "Not Given", value: "not given" },
          ],
          correctAnswer: { value: "true" },
          explanation: "Why this is true.",
        },
        {
          type: "SENTENCE_COMPLETION",
          order: 2,
          prompt: "Complete the sentence: The answer is ______.",
          passageIndex: 0,
          options: [],
          correctAnswer: { value: "example", acceptable: ["example", "an example"] },
          explanation: "Where this appears in the passage.",
        },
      ],
    },
  ],
};

export function NewTestForm() {
  const router = useRouter();
  const [json, setJson] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      toast.error("That's not valid JSON.");
      return;
    }
    startTransition(async () => {
      const result = await importTest(parsed);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Test created as a draft.");
      router.push("/admin/content");
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Paste a test definition as JSON. New tests are created as drafts — publish them from
        the content list once you&rsquo;ve reviewed them.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setJson(JSON.stringify(EXAMPLE, null, 2))}
      >
        Load example
      </Button>
      <Textarea
        value={json}
        onChange={(e) => setJson(e.target.value)}
        className="min-h-96 font-mono text-xs"
        placeholder="Paste test JSON here…"
      />
      <Button onClick={handleSubmit} disabled={pending || !json.trim()}>
        {pending ? "Creating…" : "Create test"}
      </Button>
    </div>
  );
}
