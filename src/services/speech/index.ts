import type { SpeechProvider } from "./types";

/**
 * No server-side speech-to-text backend is configured (see
 * SPEECH_PROVIDER_API_KEY in .env.example) — implement a concrete provider
 * (Whisper, Deepgram, etc.) behind this same interface when one is wired up.
 *
 * In the meantime, the Speaking module gets a real, working transcript from
 * the browser's native Web Speech API on the client (see
 * src/hooks/use-speech-recorder.ts) rather than a server round-trip — that
 * covers Chrome/Edge today. This provider exists so a higher-accuracy,
 * cross-browser server-side transcription path can be dropped in later
 * without changing any call site.
 */
class UnconfiguredSpeechProvider implements SpeechProvider {
  async transcribeAudio(): Promise<string> {
    throw new Error("No server-side SpeechProvider is configured.");
  }
  async analyzePronunciation(): Promise<{ score: number; notes: string }> {
    throw new Error("No server-side SpeechProvider is configured.");
  }
}

export const speechProvider: SpeechProvider = new UnconfiguredSpeechProvider();
export type { SpeechProvider } from "./types";
