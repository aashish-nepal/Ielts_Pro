import { useCallback, useRef, useState } from "react";

type RecorderState = "idle" | "requesting" | "recording" | "stopped" | "error";

// The Web Speech API has no official TS lib entry; declare the minimal shape used here.
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as
    | (new () => SpeechRecognitionLike)
    | null;
}

export function useSpeechRecorder() {
  // Lazy initializer runs during the client render (including hydration),
  // when `window` is available — no separate mount effect needed.
  const [supported] = useState(() => getSpeechRecognitionCtor() !== null);
  const [state, setState] = useState<RecorderState>("idle");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [durationSecs, setDurationSecs] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);

  const start = useCallback(async () => {
    setError(null);
    setTranscript("");
    setInterimTranscript("");
    setAudioBlob(null);
    setState("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      startTimeRef.current = Date.now();

      const RecognitionCtor = getSpeechRecognitionCtor();
      if (RecognitionCtor) {
        const recognition = new RecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";
        recognition.onresult = (event) => {
          let finalText = "";
          let interimText = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) finalText += result[0].transcript;
            else interimText += result[0].transcript;
          }
          if (finalText) setTranscript((prev) => `${prev} ${finalText}`.trim());
          setInterimTranscript(interimText);
        };
        recognition.onerror = () => {
          // Non-fatal: recording continues; user can type a fallback answer.
        };
        recognitionRef.current = recognition;
        recognition.start();
      }

      setState("recording");
    } catch {
      setError("Microphone access was denied. Please allow microphone access and try again.");
      setState("error");
    }
  }, []);

  const stop = useCallback(() => {
    return new Promise<void>((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder) {
        resolve();
        return;
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        setDurationSecs(Math.round((Date.now() - startTimeRef.current) / 1000));
        streamRef.current?.getTracks().forEach((t) => t.stop());
        setState("stopped");
        resolve();
      };
      recorder.stop();
      recognitionRef.current?.stop();
    });
  }, []);

  const reset = useCallback(() => {
    setState("idle");
    setTranscript("");
    setInterimTranscript("");
    setAudioBlob(null);
    setError(null);
  }, []);

  return {
    supported,
    state,
    transcript,
    interimTranscript,
    error,
    audioBlob,
    durationSecs,
    start,
    stop,
    reset,
    setTranscript,
  };
}
