import type {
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

export type AIResult<T> = { result: T; inputTokens: number; outputTokens: number; model: string };

/**
 * Provider abstraction so the app is never hard-wired to one model vendor.
 * Only the methods Phase 2 actually uses are implemented — generateStudyPlan,
 * chatWithCoach, and generateVocabularyExplanation land in a later phase
 * behind the same interface rather than as stubs today.
 */
export interface AIProvider {
  evaluateWriting(input: WritingEvaluationInput): Promise<AIResult<WritingEvaluationResult>>;
  evaluateSpeaking(input: SpeakingEvaluationInput): Promise<AIResult<SpeakingEvaluationResult>>;
  evaluateRewrite(input: RewriteEvaluationInput): Promise<AIResult<RewriteEvaluationResult>>;
  chatWithCoach(input: CoachChatInput): Promise<AIResult<string>>;
}
