"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type UploadedAudio = { name: string; url: string };

export function AudioUploader({
  id = "audio-upload",
  label = "Upload audio file",
  onUploaded,
}: {
  id?: string;
  label?: string;
  onUploaded: (item: UploadedAudio) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPending(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/audio", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed.");
        return;
      }
      onUploaded({ name: file.name, url: data.url });
      toast.success(`Uploaded ${file.name}`);
    } catch {
      toast.error("Upload failed.");
    } finally {
      setPending(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        ref={inputRef}
        type="file"
        accept="audio/*"
        disabled={pending}
        onChange={handleFileChange}
      />
    </div>
  );
}
