import type {
  GeneratedAcademicTask1,
  GeneratedGrammarLesson,
  GeneratedListeningTest,
  GeneratedReadingTest,
  GeneratedSpeakingPrompt,
  GeneratedStudyPlan,
  GeneratedVocabularyWord,
  GeneratedWritingPrompt,
  RewriteEvaluationResult,
  SpeakingEvaluationResult,
  WritingEvaluationResult,
} from "./schemas";

export class AIUnavailableError extends Error {
  constructor(message = "AI evaluation is not available right now.") {
    super(message);
    this.name = "AIUnavailableError";
  }
}

export type WritingEvaluationInput = {
  taskType: "ACADEMIC_TASK_1" | "ACADEMIC_TASK_2" | "GENERAL_TASK_1" | "GENERAL_TASK_2";
  promptText: string;
  essay: string;
  minWords: number;
};

export type SpeakingEvaluationInput = {
  responses: {
    part: "PART_1" | "PART_2" | "PART_3";
    question: string;
    transcript: string;
  }[];
};

export type RewriteEvaluationInput = {
  weakness: string;
  originalText: string;
  instruction: string;
  studentRevision: string;
};

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type CoachChatInput = {
  messages: ChatMessage[];
  context: {
    targetBand: number | null;
    currentBand: number | null;
    skillScores: { listening: number | null; reading: number | null; writing: number | null; speaking: number | null };
    weakestSkill: string | null;
    examDate: string | null;
  };
};

export type GenerateVocabularyWordInput = { recentWords: string[] };

export type GenerateGrammarLessonInput = { recentTitles: string[]; recentCategories: string[] };

export type GenerateWritingPromptInput = {
  module: "ACADEMIC" | "GENERAL_TRAINING";
  type: "ACADEMIC_TASK_2" | "GENERAL_TASK_1" | "GENERAL_TASK_2";
  recentTitles: string[];
};

export type GenerateSpeakingPromptInput = {
  part: "PART_1" | "PART_2" | "PART_3";
  recentTopics: string[];
};

export type GenerateAcademicTask1Input = { recentTitles: string[] };

export type GenerateReadingTestInput = {
  module: "ACADEMIC" | "GENERAL_TRAINING";
  recentTitles: string[];
};

export type GenerateListeningTestInput = { recentTitles: string[] };

export type GenerateStudyPlanInput = {
  targetBand: number | null;
  examDate: string | null;
  dailyStudyMins: number;
  weakestSkill: string | null;
  recentBands: Record<"LISTENING" | "READING" | "WRITING" | "SPEAKING", number[]>;
};

export type AIResult<T> = { result: T; inputTokens: number; outputTokens: number; model: string };

/** Provider abstraction so the app is never hard-wired to one model vendor. */
export interface AIProvider {
  evaluateWriting(input: WritingEvaluationInput): Promise<AIResult<WritingEvaluationResult>>;
  evaluateSpeaking(input: SpeakingEvaluationInput): Promise<AIResult<SpeakingEvaluationResult>>;
  evaluateRewrite(input: RewriteEvaluationInput): Promise<AIResult<RewriteEvaluationResult>>;
  chatWithCoach(input: CoachChatInput): Promise<AIResult<string>>;
  generateVocabularyWord(
    input: GenerateVocabularyWordInput,
  ): Promise<AIResult<GeneratedVocabularyWord>>;
  generateGrammarLesson(
    input: GenerateGrammarLessonInput,
  ): Promise<AIResult<GeneratedGrammarLesson>>;
  generateWritingPrompt(
    input: GenerateWritingPromptInput,
  ): Promise<AIResult<GeneratedWritingPrompt>>;
  generateAcademicTask1(
    input: GenerateAcademicTask1Input,
  ): Promise<AIResult<GeneratedAcademicTask1>>;
  generateSpeakingPrompt(
    input: GenerateSpeakingPromptInput,
  ): Promise<AIResult<GeneratedSpeakingPrompt>>;
  generateReadingTest(input: GenerateReadingTestInput): Promise<AIResult<GeneratedReadingTest>>;
  generateListeningTest(
    input: GenerateListeningTestInput,
  ): Promise<AIResult<GeneratedListeningTest>>;
  generateStudyPlan(input: GenerateStudyPlanInput): Promise<AIResult<GeneratedStudyPlan>>;
}
