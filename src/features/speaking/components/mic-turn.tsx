"use client";

import { useEffect, useState } from "react";
import { Mic, Square, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useSpeechRecorder } from "@/hooks/use-speech-recorder";
import { useCountdown } from "@/hooks/use-countdown";

function RecordingView({
  maxRecordSecs,
  transcript,
  interimTranscript,
  onStop,
}: {
  maxRecordSecs: number;
  transcript: string;
  interimTranscript: string;
  onStop: () => void;
}) {
  // Mounted only while actively recording, so the countdown starts exactly
  // when recording does rather than the moment the turn is shown.
  const { label } = useCountdown(maxRecordSecs, onStop);

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex size-3 animate-pulse rounded-full bg-destructive" />
        <Badge variant="outline">{label} remaining</Badge>
      </div>
      <p className="min-h-16 rounded-md bg-muted/60 p-3 text-sm text-foreground/90">
        {transcript || <span className="text-muted-foreground">Listening…</span>}{" "}
        <span className="text-muted-foreground">{interimTranscript}</span>
      </p>
      <Button variant="outline" onClick={onStop} className="gap-2">
        <Square className="size-4" /> Stop recording
      </Button>
    </>
  );
}

export function MicTurn({
  maxRecordSecs,
  autoStart = false,
  onComplete,
}: {
  maxRecordSecs: number;
  autoStart?: boolean;
  onComplete: (result: { transcript: string; audioUrl: string | null; durationSecs: number }) => void;
}) {
  const recorder = useSpeechRecorder();
  const [manualText, setManualText] = useState("");
  const [uploading, setUploading] = useState(false);
  const recording = recorder.state === "recording" || recorder.state === "requesting";

  // recorder.start()/stop() only touch state inside useSpeechRecorder's own
  // hook instance, so triggering them here is an imperative action on an
  // external system (the microphone), not a same-component state sync.
  useEffect(() => {
    if (autoStart && recorder.supported) {
      recorder.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // Finalize once the recorder has stopped and produced a blob.
  useEffect(() => {
    if (recorder.state !== "stopped" || !recorder.audioBlob) return;
    (async () => {
      setUploading(true);
      let audioUrl: string | null = null;
      try {
        const form = new FormData();
        form.append("file", recorder.audioBlob!, "recording.webm");
        const res = await fetch("/api/uploads/recording", { method: "POST", body: form });
        if (res.ok) {
          const data = (await res.json()) as { url: string };
          audioUrl = data.url;
        }
      } catch {
        // Non-fatal — evaluation runs on the transcript, audio is for playback only.
      }
      setUploading(false);
      onComplete({
        transcript: recorder.transcript.trim(),
        audioUrl,
        durationSecs: recorder.durationSecs,
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder.state, recorder.audioBlob]);

  if (!recorder.supported) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-md bg-muted/60 p-3 text-sm text-muted-foreground">
          <AlertCircle className="size-4 shrink-0" />
          Live transcription isn&rsquo;t supported in this browser. Type your answer instead
          (try Chrome or Edge for the full speaking-recorder experience).
        </div>
        <Textarea
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Type what you would say…"
          className="min-h-32"
        />
        <Button
          onClick={() => onComplete({ transcript: manualText.trim(), audioUrl: null, durationSecs: 0 })}
          disabled={!manualText.trim()}
        >
          Continue
        </Button>
      </div>
    );
  }

  if (recorder.error) {
    return (
      <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        {recorder.error}
      </div>
    );
  }

  if (uploading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Saving your response…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recording ? (
        <RecordingView
          maxRecordSecs={maxRecordSecs}
          transcript={recorder.transcript}
          interimTranscript={recorder.interimTranscript}
          onStop={() => recorder.stop()}
        />
      ) : (
        <Button onClick={() => recorder.start()} className="gap-2">
          <Mic className="size-4" /> Start recording
        </Button>
      )}
    </div>
  );
}
