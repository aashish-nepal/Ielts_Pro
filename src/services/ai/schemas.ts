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

export const generatedVocabularyWordSchema = z.object({
  word: z.string().min(1).max(60),
  meaning: z.string().min(1).max(300),
  example: z.string().min(1).max(400),
  synonyms: z.array(z.string()).min(2).max(6),
  antonyms: z.array(z.string()).max(6),
  partOfSpeech: z.enum(["noun", "verb", "adjective", "adverb", "phrase"]),
  pronunciation: z.string().max(60).optional(),
  difficulty: z.enum(["band-6", "band-6.5", "band-7", "band-7.5", "band-8"]),
  tags: z.array(z.string()).min(1).max(5),
});
export type GeneratedVocabularyWord = z.infer<typeof generatedVocabularyWordSchema>;

export const generatedGrammarLessonSchema = z.object({
  category: z.string().min(1).max(60),
  title: z.string().min(1).max(160),
  content: z.string().min(200).max(6000),
});
export type GeneratedGrammarLesson = z.infer<typeof generatedGrammarLessonSchema>;

export const generatedWritingPromptSchema = z.object({
  title: z.string().trim().min(3).max(160),
  prompt: z.string().trim().min(20).max(4000),
  minWords: z.number().int().min(50).max(500),
});
export type GeneratedWritingPrompt = z.infer<typeof generatedWritingPromptSchema>;

export const generatedSpeakingPromptSchema = z.object({
  topic: z.string().trim().min(3).max(160),
  cueCardText: z.string().trim().max(2000).optional(),
  followUps: z.array(z.string().trim().min(3).max(400)).max(10),
});
export type GeneratedSpeakingPrompt = z.infer<typeof generatedSpeakingPromptSchema>;

export const generatedAcademicTask1Schema = z.object({
  chartTitle: z.string().trim().min(3).max(160),
  prompt: z.string().trim().min(20).max(1000),
  minWords: z.number().int().min(150).max(200),
  chartType: z.enum(["bar", "line", "pie", "table"]),
  unit: z.string().trim().max(40).optional(),
  categories: z.array(z.string().trim().min(1).max(60)).min(2).max(8),
  series: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        values: z.array(z.number()).min(2).max(8),
      }),
    )
    .min(1)
    .max(5),
});
export type GeneratedAcademicTask1 = z.infer<typeof generatedAcademicTask1Schema>;

const QUESTION_TYPES = [
  "MULTIPLE_CHOICE",
  "TRUE_FALSE_NOT_GIVEN",
  "YES_NO_NOT_GIVEN",
  "MATCHING_HEADINGS",
  "MATCHING_INFORMATION",
  "MATCHING_FEATURES",
  "SENTENCE_COMPLETION",
  "SUMMARY_COMPLETION",
  "NOTE_COMPLETION",
  "TABLE_COMPLETION",
  "FLOW_CHART_COMPLETION",
  "DIAGRAM_LABELING",
  "SHORT_ANSWER",
] as const;

const generatedQuestionSchema = z.object({
  type: z.enum(QUESTION_TYPES),
  order: z.number().int().min(1),
  prompt: z.string().trim().min(3).max(1000),
  options: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).max(8).default([]),
  correctAnswer: z.object({
    value: z.string().min(1),
    acceptable: z.array(z.string()).optional(),
  }),
  explanation: z.string().trim().max(1000).optional(),
});

export const generatedReadingTestSchema = z.object({
  testTitle: z.string().trim().min(3).max(160),
  testDescription: z.string().trim().max(500).optional(),
  durationMins: z.number().int().min(10).max(60),
  sectionInstructions: z.string().trim().max(500).optional(),
  passageTitle: z.string().trim().min(1).max(200),
  passageBody: z.string().trim().min(200),
  questions: z.array(generatedQuestionSchema).min(5).max(8),
});
export type GeneratedReadingTest = z.infer<typeof generatedReadingTestSchema>;

export const generatedListeningTestSchema = z.object({
  testTitle: z.string().trim().min(3).max(160),
  testDescription: z.string().trim().max(500).optional(),
  durationMins: z.number().int().min(10).max(40),
  sectionInstructions: z.string().trim().max(500).optional(),
  audioTitle: z.string().trim().min(1).max(200),
  transcript: z.string().trim().min(200).max(8000),
  questions: z.array(generatedQuestionSchema).min(5).max(8),
});
export type GeneratedListeningTest = z.infer<typeof generatedListeningTestSchema>;

export const generatedStudyPlanSchema = z.object({
  tasks: z
    .array(
      z.object({
        dayOffset: z.number().int().min(0).max(6),
        skill: z.enum(["LISTENING", "READING", "WRITING", "SPEAKING", "VOCABULARY", "GRAMMAR"]),
        focus: z.string().trim().min(3).max(160),
        durationMins: z.number().int().min(10).max(120),
      }),
    )
    .min(3)
    .max(14),
});
export type GeneratedStudyPlan = z.infer<typeof generatedStudyPlanSchema>;
