export interface SpeechProvider {
  transcribeAudio(input: { buffer: Buffer; contentType: string }): Promise<string>;
  analyzePronunciation(input: {
    buffer: Buffer;
    contentType: string;
    referenceText: string;
  }): Promise<{ score: number; notes: string }>;
}
