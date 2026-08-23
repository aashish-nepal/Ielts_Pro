import { ApiError, GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import {
  generatedAcademicTask1Schema,
  generatedGrammarLessonSchema,
  generatedListeningTestSchema,
  generatedReadingTestSchema,
  generatedSpeakingPromptSchema,
  generatedStudyPlanSchema,
  generatedVocabularyWordSchema,
  generatedWritingPromptSchema,
  rewriteEvaluationSchema,
  speakingEvaluationSchema,
  writingEvaluationSchema,
} from "./schemas";
import {
  AIUnavailableError,
  type AIProvider,
  type AIResult,
  type CoachChatInput,
  type GenerateAcademicTask1Input,
  type GenerateGrammarLessonInput,
  type GenerateListeningTestInput,
  type GenerateReadingTestInput,
  type GenerateSpeakingPromptInput,
  type GenerateStudyPlanInput,
  type GenerateVocabularyWordInput,
  type GenerateWritingPromptInput,
  type RewriteEvaluationInput,
  type SpeakingEvaluationInput,
  type WritingEvaluationInput,
} from "./types";
import {
  ACADEMIC_TASK1_GENERATOR_SYSTEM,
  buildCoachSystemPrompt,
  buildStudyPlanUserMessage,
  GRAMMAR_GENERATOR_SYSTEM,
  LISTENING_GENERATOR_SYSTEM,
  READING_GENERATOR_SYSTEM,
  REWRITE_MENTOR_SYSTEM,
  SPEAKING_EXAMINER_SYSTEM,
  SPEAKING_PROMPT_GENERATOR_SYSTEM,
  STUDY_PLAN_GENERATOR_SYSTEM,
  VOCAB_GENERATOR_SYSTEM,
  WRITING_EXAMINER_SYSTEM,
  WRITING_PROMPT_GENERATOR_SYSTEM,
} from "./prompts";

/**
 * Free-tier alternative to AnthropicProvider, behind the same AIProvider
 * interface — select it via AI_PROVIDER=gemini. Gemini's JSON mode
 * (responseMimeType) isn't as strictly schema-enforced as Claude's
 * zodOutputFormat, so every response is re-validated with the exact same
 * Zod schemas Claude uses before it's ever trusted — a shape mismatch is
 * treated identically to an unavailable model (see generateJson below).
 */

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

const CONTENT_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.6-flash";

// Free tier caps at a handful of requests/minute — a burst of calls (e.g.
// the daily content cron firing 8+ generations back to back) reliably hits
// this. Retry with backoff rather than failing outright; this is a
// background job with nobody waiting in real time, so a slower success
// beats a fast failure.
const RATE_LIMIT_BACKOFF_MS = [8_000, 20_000];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateJson<T>(params: {
  model: string;
  systemInstruction: string;
  jsonShapeHint: string;
  userContent: string;
  schema: z.ZodType<T>;
  maxOutputTokens?: number;
}): Promise<AIResult<T>> {
  const client = getClient();
  if (!client) throw new AIUnavailableError();

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: params.model,
        contents: params.userContent,
        config: {
          systemInstruction: `${params.systemInstruction}\n\nRespond with JSON only (no markdown fences), matching exactly this shape:\n${params.jsonShapeHint}`,
          responseMimeType: "application/json",
          maxOutputTokens: params.maxOutputTokens ?? 2048,
        },
      });

      const text = response.text;
      if (!text) throw new AIUnavailableError();

      const parsed = params.schema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        console.error("Gemini response failed schema validation:", parsed.error.issues);
        throw new AIUnavailableError();
      }

      return {
        result: parsed.data,
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        model: params.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;

      const isRateLimit = error instanceof ApiError && error.status === 429;
      if (isRateLimit && attempt < RATE_LIMIT_BACKOFF_MS.length) {
        await sleep(RATE_LIMIT_BACKOFF_MS[attempt]);
        continue;
      }

      console.error("Gemini generateJson failed:", error);
      throw new AIUnavailableError();
    }
  }
}

const WRITING_EVAL_SHAPE = `{"taskResponseScore": number, "coherenceScore": number, "lexicalScore": number, "grammarScore": number, "overallBand": number, "strengths": string[], "weaknesses": string[], "paragraphFeedback": {"paragraphIndex": number, "comment": string}[], "sentenceCorrections": {"original": string, "suggestion": string, "explanation": string}[], "improvementChallenges": {"weakness": string, "originalText": string, "instruction": string}[] (3-5 items)}`;

const SPEAKING_EVAL_SHAPE = `{"fluencyScore": number, "lexicalScore": number, "grammarScore": number, "pronunciationScore": number, "overallBand": number, "strengths": string[], "weaknesses": string[], "fluencyNotes": string, "vocabularyNotes": string, "grammarCorrections": {"original": string, "suggestion": string}[], "pronunciationNotes": string, "modelAnswer": {"question": string, "answer": string}}`;

const REWRITE_EVAL_SHAPE = `{"isImprovement": boolean, "feedback": string, "suggestedVersion"?: string}`;

const VOCAB_SHAPE = `{"word": string, "meaning": string, "example": string, "synonyms": string[], "antonyms": string[], "partOfSpeech": "noun"|"verb"|"adjective"|"adverb"|"phrase", "pronunciation"?: string, "difficulty": "band-6"|"band-6.5"|"band-7"|"band-7.5"|"band-8", "tags": string[]}`;

const GRAMMAR_SHAPE = `{"category": string, "title": string, "content": string}`;

const WRITING_PROMPT_SHAPE = `{"title": string, "prompt": string, "minWords": number}`;

const ACADEMIC_TASK1_SHAPE = `{"chartTitle": string, "prompt": string, "minWords": number (150-200), "chartType": "bar"|"line"|"pie"|"table", "unit"?: string, "categories": string[] (2-8 items), "series": {"name": string, "values": number[]}[] (1-5 items, each values array same length as categories)}`;

const SPEAKING_PROMPT_SHAPE = `{"topic": string, "cueCardText"?: string, "followUps": string[]}`;

const QUESTION_SHAPE = `{"type": "MULTIPLE_CHOICE"|"TRUE_FALSE_NOT_GIVEN"|"YES_NO_NOT_GIVEN"|"MATCHING_HEADINGS"|"MATCHING_INFORMATION"|"MATCHING_FEATURES"|"SENTENCE_COMPLETION"|"SUMMARY_COMPLETION"|"NOTE_COMPLETION"|"TABLE_COMPLETION"|"FLOW_CHART_COMPLETION"|"DIAGRAM_LABELING"|"SHORT_ANSWER", "order": number, "prompt": string, "options": {"label": string, "value": string}[], "correctAnswer": {"value": string, "acceptable"?: string[]}, "explanation"?: string}`;

const READING_TEST_SHAPE = `{"testTitle": string, "testDescription"?: string, "durationMins": number, "sectionInstructions"?: string, "passageTitle": string, "passageBody": string, "questions": ${QUESTION_SHAPE}[] (5-8 items)}`;

const LISTENING_TEST_SHAPE = `{"testTitle": string, "testDescription"?: string, "durationMins": number, "sectionInstructions"?: string, "audioTitle": string, "transcript": string, "questions": ${QUESTION_SHAPE}[] (5-8 items)}`;

const STUDY_PLAN_SHAPE = `{"tasks": {"dayOffset": number (0-6), "skill": "LISTENING"|"READING"|"WRITING"|"SPEAKING"|"VOCABULARY"|"GRAMMAR", "focus": string, "durationMins": number}[] (3-14 items)}`;

export class GeminiProvider implements AIProvider {
  async evaluateWriting(
    input: WritingEvaluationInput,
  ): Promise<AIResult<import("./schemas").WritingEvaluationResult>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: WRITING_EXAMINER_SYSTEM,
      jsonShapeHint: WRITING_EVAL_SHAPE,
      userContent: `Task type: ${input.taskType}\nMinimum words: ${input.minWords}\n\nPrompt:\n${input.promptText}\n\nStudent's response:\n${input.essay}`,
      schema: writingEvaluationSchema,
      maxOutputTokens: 8192,
    });
  }

  async evaluateSpeaking(
    input: SpeakingEvaluationInput,
  ): Promise<AIResult<import("./schemas").SpeakingEvaluationResult>> {
    const transcript = input.responses
      .map((r, i) => `[${r.part} — Q${i + 1}] ${r.question}\nCandidate: ${r.transcript}`)
      .join("\n\n");

    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: SPEAKING_EXAMINER_SYSTEM,
      jsonShapeHint: SPEAKING_EVAL_SHAPE,
      userContent: `Speaking test transcript:\n\n${transcript}`,
      schema: speakingEvaluationSchema,
      maxOutputTokens: 8192,
    });
  }

  async evaluateRewrite(
    input: RewriteEvaluationInput,
  ): Promise<AIResult<import("./schemas").RewriteEvaluationResult>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: REWRITE_MENTOR_SYSTEM,
      jsonShapeHint: REWRITE_EVAL_SHAPE,
      userContent: `Weakness: ${input.weakness}\nOriginal sentence: ${input.originalText}\nInstruction given to student: ${input.instruction}\n\nStudent's revision: ${input.studentRevision}`,
      schema: rewriteEvaluationSchema,
      maxOutputTokens: 1024,
    });
  }

  async chatWithCoach(input: CoachChatInput): Promise<AIResult<string>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const history = input.messages.map((m) => `${m.role === "user" ? "Student" : "Coach"}: ${m.content}`).join("\n");
      const response = await client.models.generateContent({
        model: CONTENT_MODEL,
        contents: history,
        config: {
          systemInstruction: buildCoachSystemPrompt(input.context),
          maxOutputTokens: 1024,
        },
      });

      const text = response.text;
      if (!text) throw new AIUnavailableError();

      return {
        result: text,
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        model: CONTENT_MODEL,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("Gemini chatWithCoach failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateVocabularyWord(
    input: GenerateVocabularyWordInput,
  ): Promise<AIResult<import("./schemas").GeneratedVocabularyWord>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: VOCAB_GENERATOR_SYSTEM,
      jsonShapeHint: VOCAB_SHAPE,
      userContent:
        input.recentWords.length > 0
          ? `Words already on the platform — do not generate any of these:\n${input.recentWords.join(", ")}`
          : "Generate the first word for the platform's vocabulary bank.",
      schema: generatedVocabularyWordSchema,
      maxOutputTokens: 1024,
    });
  }

  async generateGrammarLesson(
    input: GenerateGrammarLessonInput,
  ): Promise<AIResult<import("./schemas").GeneratedGrammarLesson>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: GRAMMAR_GENERATOR_SYSTEM,
      jsonShapeHint: GRAMMAR_SHAPE,
      userContent:
        input.recentTitles.length > 0
          ? `Existing lesson titles — never reuse one:\n${input.recentTitles.join(", ")}\n\nExisting categories:\n${input.recentCategories.join(", ")}`
          : "Generate the first lesson for the platform's grammar bank.",
      schema: generatedGrammarLessonSchema,
      maxOutputTokens: 2048,
    });
  }

  async generateWritingPrompt(
    input: GenerateWritingPromptInput,
  ): Promise<AIResult<import("./schemas").GeneratedWritingPrompt>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: WRITING_PROMPT_GENERATOR_SYSTEM,
      jsonShapeHint: WRITING_PROMPT_SHAPE,
      userContent: `Module: ${input.module}\nTask type: ${input.type}${
        input.recentTitles.length > 0
          ? `\n\nExisting prompt titles — do not repeat the same topic:\n${input.recentTitles.join(", ")}`
          : ""
      }`,
      schema: generatedWritingPromptSchema,
      maxOutputTokens: 1536,
    });
  }

  async generateAcademicTask1(
    input: GenerateAcademicTask1Input,
  ): Promise<AIResult<import("./schemas").GeneratedAcademicTask1>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: ACADEMIC_TASK1_GENERATOR_SYSTEM,
      jsonShapeHint: ACADEMIC_TASK1_SHAPE,
      userContent:
        input.recentTitles.length > 0
          ? `Existing chart titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
          : "Generate the first Academic Task 1 chart for the platform.",
      schema: generatedAcademicTask1Schema,
      maxOutputTokens: 1536,
    });
  }

  async generateSpeakingPrompt(
    input: GenerateSpeakingPromptInput,
  ): Promise<AIResult<import("./schemas").GeneratedSpeakingPrompt>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: SPEAKING_PROMPT_GENERATOR_SYSTEM,
      jsonShapeHint: SPEAKING_PROMPT_SHAPE,
      userContent: `Part: ${input.part}${
        input.recentTopics.length > 0
          ? `\n\nExisting topics — do not repeat one:\n${input.recentTopics.join(", ")}`
          : ""
      }`,
      schema: generatedSpeakingPromptSchema,
      maxOutputTokens: 1024,
    });
  }

  async generateReadingTest(
    input: GenerateReadingTestInput,
  ): Promise<AIResult<import("./schemas").GeneratedReadingTest>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: READING_GENERATOR_SYSTEM,
      jsonShapeHint: READING_TEST_SHAPE,
      userContent: `Module: ${input.module}${
        input.recentTitles.length > 0
          ? `\n\nExisting passage titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
          : ""
      }`,
      schema: generatedReadingTestSchema,
      maxOutputTokens: 8192,
    });
  }

  async generateListeningTest(
    input: GenerateListeningTestInput,
  ): Promise<AIResult<import("./schemas").GeneratedListeningTest>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: LISTENING_GENERATOR_SYSTEM,
      jsonShapeHint: LISTENING_TEST_SHAPE,
      userContent:
        input.recentTitles.length > 0
          ? `Existing listening titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
          : "Generate the first listening section for the platform.",
      schema: generatedListeningTestSchema,
      maxOutputTokens: 8192,
    });
  }

  async generateStudyPlan(
    input: GenerateStudyPlanInput,
  ): Promise<AIResult<import("./schemas").GeneratedStudyPlan>> {
    return generateJson({
      model: CONTENT_MODEL,
      systemInstruction: STUDY_PLAN_GENERATOR_SYSTEM,
      jsonShapeHint: STUDY_PLAN_SHAPE,
      userContent: buildStudyPlanUserMessage(input),
      schema: generatedStudyPlanSchema,
      maxOutputTokens: 2048,
    });
  }
}
