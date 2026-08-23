"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Copy, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { importTest, updateTest } from "@/server/actions/admin";
import { AudioUploader, type UploadedAudio } from "./audio-uploader";

function UploadedAudioRow({ item }: { item: UploadedAudio }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy — select and copy the URL manually.");
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border p-2 text-sm">
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{item.name}</span>
      <code className="min-w-0 flex-1 truncate rounded bg-muted px-1.5 py-0.5 text-xs">
        {item.url}
      </code>
      <Button type="button" size="icon" variant="ghost" onClick={handleCopy}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </Button>
    </div>
  );
}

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

const LISTENING_EXAMPLE = {
  title: "Example Listening Test",
  slug: "example-listening-test",
  description: "Three-part listening test with one audio track per part.",
  durationMins: 30,
  isDiagnostic: false,
  sections: [
    {
      skill: "LISTENING",
      order: 1,
      title: "Part 1",
      instructions: "Listen and answer questions 1-5.",
      passages: [],
      audios: [
        {
          title: "Part 1 audio",
          url: "PASTE_UPLOADED_URL_HERE",
          order: 1,
          transcript: "Full transcript of the audio goes here...",
        },
      ],
      questions: [
        {
          type: "NOTE_COMPLETION",
          order: 1,
          prompt: "Customer's last name: ______",
          audioIndex: 0,
          options: [],
          correctAnswer: { value: "Smith", acceptable: ["smith"] },
          explanation: "Stated near the start of the call.",
        },
      ],
    },
    {
      skill: "LISTENING",
      order: 2,
      title: "Part 2",
      instructions: "Listen and answer questions 6-10.",
      passages: [],
      audios: [
        {
          title: "Part 2 audio",
          url: "PASTE_UPLOADED_URL_HERE",
          order: 1,
          transcript: "Full transcript of the audio goes here...",
        },
      ],
      questions: [
        {
          type: "MULTIPLE_CHOICE",
          order: 1,
          prompt: "What time does the museum open on weekends?",
          audioIndex: 0,
          options: [
            { label: "9am", value: "9am" },
            { label: "10am", value: "10am" },
            { label: "11am", value: "11am" },
          ],
          correctAnswer: { value: "10am" },
          explanation: "Stated by the guide during the introduction.",
        },
      ],
    },
    {
      skill: "LISTENING",
      order: 3,
      title: "Part 3",
      instructions: "Listen and answer questions 11-15.",
      passages: [],
      audios: [
        {
          title: "Part 3 audio",
          url: "PASTE_UPLOADED_URL_HERE",
          order: 1,
          transcript: "Full transcript of the audio goes here...",
        },
      ],
      questions: [
        {
          type: "SHORT_ANSWER",
          order: 1,
          prompt: "What topic is the student's assignment about?",
          audioIndex: 0,
          options: [],
          correctAnswer: { value: "renewable energy", acceptable: ["renewable energy sources"] },
          explanation: "Mentioned partway through the discussion.",
        },
      ],
    },
  ],
};

export function NewTestForm({
  testId,
  initialJson,
}: {
  testId?: string;
  initialJson?: string;
}) {
  const router = useRouter();
  const isEditing = Boolean(testId);
  const [json, setJson] = useState(initialJson ?? "");
  const [uploadedAudios, setUploadedAudios] = useState<UploadedAudio[]>([]);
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
      const result = testId ? await updateTest(testId, parsed) : await importTest(parsed);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(isEditing ? "Test updated." : "Test created as a draft.");
      router.push("/admin/content");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {isEditing
          ? "Edit the test definition as JSON. Changes apply immediately, regardless of status."
          : "Paste a test definition as JSON. New tests are created as drafts — publish them from the content list once you’ve reviewed them."}
      </p>

      <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <UploadCloud className="size-4" /> Listening/Speaking audio
        </div>
        <p className="text-xs text-muted-foreground">
          Upload each audio file to get a hosted URL, then paste it into the matching
          section&rsquo;s <code className="rounded bg-muted px-1 py-0.5">audios[].url</code> field
          below.
        </p>
        <AudioUploader
          onUploaded={(item) => setUploadedAudios((prev) => [...prev, item])}
        />
        {uploadedAudios.length > 0 && (
          <div className="space-y-1.5">
            {uploadedAudios.map((item, i) => (
              <UploadedAudioRow key={`${item.url}-${i}`} item={item} />
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setJson(JSON.stringify(EXAMPLE, null, 2))}
        >
          Load reading example
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setJson(JSON.stringify(LISTENING_EXAMPLE, null, 2))}
        >
          Load listening example
        </Button>
      </div>
      <Textarea
        value={json}
        onChange={(e) => setJson(e.target.value)}
        className="min-h-96 font-mono text-xs"
        placeholder="Paste test JSON here…"
      />
      <Button onClick={handleSubmit} disabled={pending || !json.trim()}>
        {pending ? "Saving…" : isEditing ? "Save changes" : "Create test"}
      </Button>
    </div>
  );
}
