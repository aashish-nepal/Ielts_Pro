import { z } from "zod";

export const onboardingSchema = z.object({
  ieltsModule: z.enum(["ACADEMIC", "GENERAL_TRAINING"]),
  targetBand: z.number().min(4).max(9),
  examDate: z.string().min(1, "Pick your exam date"),
  dailyStudyMins: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60), z.literal(90)]),
  biggestWeakness: z.enum([
    "LISTENING",
    "READING",
    "WRITING",
    "SPEAKING",
    "VOCABULARY",
    "GRAMMAR",
  ]),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export const bandOptions = [5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9] as const;

export const dailyStudyOptions = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "60 minutes" },
  { value: 90, label: "90+ minutes" },
] as const;

export const weaknessOptions = [
  { value: "LISTENING", label: "Listening" },
  { value: "READING", label: "Reading" },
  { value: "WRITING", label: "Writing" },
  { value: "SPEAKING", label: "Speaking" },
  { value: "VOCABULARY", label: "Vocabulary" },
  { value: "GRAMMAR", label: "Grammar" },
] as const;
