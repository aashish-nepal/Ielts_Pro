"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createSpeakingPrompt, updateSpeakingPrompt } from "@/server/actions/admin";

type Part = "PART_1" | "PART_2" | "PART_3";

export function SpeakingPromptForm({
  promptId,
  initial,
}: {
  promptId?: string;
  initial?: {
    part: Part;
    topic: string;
    cueCardText: string;
    followUps: string[];
  };
}) {
  const router = useRouter();
  const isEditing = Boolean(promptId);
  const [part, setPart] = useState<Part>(initial?.part ?? "PART_1");
  const [topic, setTopic] = useState(initial?.topic ?? "");
  const [cueCardText, setCueCardText] = useState(initial?.cueCardText ?? "");
  const [followUps, setFollowUps] = useState<string[]>(
    initial?.followUps && initial.followUps.length > 0 ? initial.followUps : [""],
  );
  const [pending, startTransition] = useTransition();

  function updateFollowUp(index: number, value: string) {
    setFollowUps((prev) => prev.map((f, i) => (i === index ? value : f)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const data = {
        part,
        topic,
        cueCardText,
        followUps: followUps.map((f) => f.trim()).filter(Boolean),
      };
      const result = promptId
        ? await updateSpeakingPrompt(promptId, data)
        : await createSpeakingPrompt(data);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(isEditing ? "Speaking prompt updated." : "Speaking prompt created as a draft.");
      router.push("/admin/content");
      router.refresh();
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <Label>Part</Label>
        <Select value={part} onValueChange={(v) => setPart(v as typeof part)}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PART_1">Part 1 — Introduction</SelectItem>
            <SelectItem value="PART_2">Part 2 — Cue Card</SelectItem>
            <SelectItem value="PART_3">Part 3 — Discussion</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="topic">Topic</Label>
        <Input id="topic" required value={topic} onChange={(e) => setTopic(e.target.value)} />
      </div>

      {part === "PART_2" && (
        <div className="space-y-1.5">
          <Label htmlFor="cueCardText">Cue card text</Label>
          <Textarea
            id="cueCardText"
            value={cueCardText}
            onChange={(e) => setCueCardText(e.target.value)}
            className="min-h-32"
            placeholder={"Describe...\n\nYou should say:\n- ...\n- ...\n\nand explain..."}
          />
        </div>
      )}

      {part !== "PART_2" && (
        <div className="space-y-2">
          <Label>Questions</Label>
          {followUps.map((f, i) => (
            <div key={i} className="flex gap-2">
              <Input value={f} onChange={(e) => updateFollowUp(i, e.target.value)} />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => setFollowUps((prev) => prev.filter((_, idx) => idx !== i))}
                disabled={followUps.length === 1}
              >
                <X className="size-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setFollowUps((prev) => [...prev, ""])}
          >
            <Plus className="size-4" /> Add question
          </Button>
        </div>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : isEditing ? "Save changes" : "Create as draft"}
      </Button>
    </form>
  );
}
