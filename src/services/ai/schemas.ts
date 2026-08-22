import { z } from "zod";

/**
 * Shapes for every AI evaluation result. These double as the structured
 * output schema sent to Claude (via zodOutputFormat) and as the runtime
 * validator for whatever comes back — never trust AI output unvalidated.
 */

const band = z.number().min(0).max(9);

export const writingEvaluationSchema = z.object({
  taskResponseScore: band,
  coherenceScore: band,
  lexicalScore: band,
  grammarScore: band,
  overallBand: band,
  strengths: z.array(z.string()).min(1).max(5),
  weaknesses: z.array(z.string()).min(1).max(5),
  paragraphFeedback: z
    .array(
      z.object({
        paragraphIndex: z.number().int(),
        comment: z.string(),
      }),
    )
    .max(8),
  sentenceCorrections: z
    .array(
      z.object({
        original: z.string(),
        suggestion: z.string(),
        explanation: z.string(),
      }),
    )
    .max(8),
  improvementChallenges: z
    .array(
      z.object({
        weakness: z.string(),
        originalText: z.string(),
        instruction: z.string(),
      }),
    )
    .min(3)
    .max(5),
});
export type WritingEvaluationResult = z.infer<typeof writingEvaluationSchema>;

export const rewriteEvaluationSchema = z.object({
  isImprovement: z.boolean(),
  feedback: z.string(),
  suggestedVersion: z.string().optional(),
});
export type RewriteEvaluationResult = z.infer<typeof rewriteEvaluationSchema>;

export const speakingEvaluationSchema = z.object({
  fluencyScore: band,
  lexicalScore: band,
  grammarScore: band,
  pronunciationScore: band,
  overallBand: band,
  strengths: z.array(z.string()).min(1).max(5),
  weaknesses: z.array(z.string()).min(1).max(5),
  fluencyNotes: z.string(),
  vocabularyNotes: z.string(),
  grammarCorrections: z
    .array(z.object({ original: z.string(), suggestion: z.string() }))
    .max(8),
  pronunciationNotes: z.string(),
  modelAnswer: z.object({ question: z.string(), answer: z.string() }),
});
export type SpeakingEvaluationResult = z.infer<typeof speakingEvaluationSchema>;
