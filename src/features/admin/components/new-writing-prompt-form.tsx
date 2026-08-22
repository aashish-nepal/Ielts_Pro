"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { createWritingPrompt } from "@/server/actions/admin";

export function NewWritingPromptForm() {
  const router = useRouter();
  const [module, setModule] = useState<"ACADEMIC" | "GENERAL_TRAINING">("ACADEMIC");
  const [type, setType] = useState<"ACADEMIC_TASK_1" | "ACADEMIC_TASK_2" | "GENERAL_TASK_1" | "GENERAL_TASK_2">(
    "ACADEMIC_TASK_2",
  );
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [minWords, setMinWords] = useState(250);
  const [imageUrl, setImageUrl] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createWritingPrompt({ module, type, title, prompt, minWords, imageUrl });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Writing prompt created as a draft.");
      router.push("/admin/content");
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Module</Label>
          <Select value={module} onValueChange={(v) => setModule(v as typeof module)}>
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
          <Label>Task type</Label>
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACADEMIC_TASK_1">Academic Task 1</SelectItem>
              <SelectItem value="ACADEMIC_TASK_2">Academic Task 2</SelectItem>
              <SelectItem value="GENERAL_TASK_1">General Task 1</SelectItem>
              <SelectItem value="GENERAL_TASK_2">General Task 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prompt">Prompt text</Label>
        <Textarea
          id="prompt"
          required
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-40"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="minWords">Minimum words</Label>
          <Input
            id="minWords"
            type="number"
            required
            value={minWords}
            onChange={(e) => setMinWords(Number(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="imageUrl">Image URL (Task 1 charts, optional)</Label>
          <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create as draft"}
      </Button>
    </form>
  );
}
