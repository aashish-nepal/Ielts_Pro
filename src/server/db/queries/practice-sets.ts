import type { IeltsModule } from "@prisma/client";
import {
  findNextSpeakingPrompt,
  findNextTest,
  findNextWritingPrompt,
} from "./content-recommendations";

/**
 * A "daily practice set" isn't a persisted model — it's the newest published
 * Test (Reading or Listening), WritingPrompt, and SpeakingPrompt for a
 * module the user hasn't already done, assembled on read. Only returned
 * once all pieces exist, so the UI never shows a partial/broken set.
 */
export async function getDailyPracticeSet(userId: string, module: IeltsModule) {
  const [readingTest, listeningTest, writingPrompt, speakingPrompt] = await Promise.all([
    findNextTest(userId, "READING", module),
    findNextTest(userId, "LISTENING", module),
    findNextWritingPrompt(userId, module),
    findNextSpeakingPrompt(),
  ]);

  if (!readingTest || !listeningTest || !writingPrompt || !speakingPrompt) return null;

  return { readingTest, listeningTest, writingPrompt, speakingPrompt };
}
