import { z } from "zod";

export const writingPromptSchema = z.object({
  module: z.enum(["ACADEMIC", "GENERAL_TRAINING"]),
  type: z.enum(["ACADEMIC_TASK_1", "ACADEMIC_TASK_2", "GENERAL_TASK_1", "GENERAL_TASK_2"]),
  title: z.string().trim().min(3).max(160),
  prompt: z.string().trim().min(20).max(4000),
  minWords: z.number().int().min(50).max(500),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
});
export type WritingPromptInput = z.infer<typeof writingPromptSchema>;

export const speakingPromptSchema = z.object({
  part: z.enum(["PART_1", "PART_2", "PART_3"]),
  topic: z.string().trim().min(3).max(160),
  cueCardText: z.string().trim().max(2000).optional().or(z.literal("")),
  followUps: z.array(z.string().trim().min(3).max(400)).max(10),
});
export type SpeakingPromptInput = z.infer<typeof speakingPromptSchema>;

/** JSON import shape for a full Reading/Listening test — see /admin/content/new-test. */
export const testImportSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  module: z.enum(["ACADEMIC", "GENERAL_TRAINING"]).optional(),
  difficulty: z.string().trim().max(40).optional().or(z.literal("")),
  durationMins: z.number().int().min(5).max(180),
  isDiagnostic: z.boolean().default(false),
  sections: z
    .array(
      z.object({
        skill: z.enum(["READING", "LISTENING"]),
        order: z.number().int().min(1),
        title: z.string().trim().max(160).optional().or(z.literal("")),
        instructions: z.string().trim().max(500).optional().or(z.literal("")),
        passages: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(200),
              body: z.string().trim().min(20),
              order: z.number().int().min(1),
            }),
          )
          .max(3)
          .default([]),
        audios: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(200),
              url: z.string().trim().min(1),
              transcript: z.string().trim().max(8000).optional().or(z.literal("")),
              order: z.number().int().min(1),
            }),
          )
          .max(3)
          .default([]),
        questions: z
          .array(
            z.object({
              type: z.enum([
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
              ]),
              order: z.number().int().min(1),
              prompt: z.string().trim().min(3).max(1000),
              passageIndex: z.number().int().min(0).optional(),
              audioIndex: z.number().int().min(0).optional(),
              options: z
                .array(z.object({ label: z.string().min(1), value: z.string().min(1) }))
                .max(8)
                .default([]),
              correctAnswer: z.object({
                value: z.string().min(1),
                acceptable: z.array(z.string()).optional(),
              }),
              explanation: z.string().trim().max(1000).optional().or(z.literal("")),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});
export type TestImportInput = z.infer<typeof testImportSchema>;
