"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { attachTestAudio } from "@/server/actions/admin";
import { AudioUploader, type UploadedAudio } from "./audio-uploader";

export function TestAudioRow({
  audioId,
  title,
  url,
}: {
  audioId: string;
  title: string;
  url: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleUploaded(item: UploadedAudio) {
    startTransition(async () => {
      const result = await attachTestAudio(audioId, item.url);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Audio attached.");
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        {url ? (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Check className="size-3.5 text-primary" /> <code className="truncate">{url}</code>
          </p>
        ) : (
          <Badge variant="destructive" className="mt-1">
            No audio uploaded
          </Badge>
        )}
      </div>
      <div className="w-64 shrink-0">
        <AudioUploader
          id={`audio-upload-${audioId}`}
          label={url ? "Replace audio" : "Upload audio"}
          onUploaded={handleUploaded}
        />
      </div>
      {pending && <p className="text-xs text-muted-foreground">Saving…</p>}
    </div>
  );
}
