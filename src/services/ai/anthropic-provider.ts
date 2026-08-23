import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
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

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

const WRITING_MODEL = process.env.AI_WRITING_MODEL ?? "claude-opus-5";
const SPEAKING_MODEL = process.env.AI_SPEAKING_MODEL ?? "claude-opus-5";
const COACH_MODEL = process.env.AI_COACH_MODEL ?? "claude-opus-5";
const CONTENT_MODEL = process.env.AI_CONTENT_MODEL ?? "claude-sonnet-5";

export class AnthropicProvider implements AIProvider {
  async evaluateWriting(
    input: WritingEvaluationInput,
  ): Promise<AIResult<import("./schemas").WritingEvaluationResult>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: WRITING_MODEL,
        max_tokens: 4096,
        output_config: { effort: "medium", format: zodOutputFormat(writingEvaluationSchema) },
        system: [
          { type: "text", text: WRITING_EXAMINER_SYSTEM, cache_control: { type: "ephemeral" } },
        ],
        messages: [
          {
            role: "user",
            content: `Task type: ${input.taskType}\nMinimum words: ${input.minWords}\n\nPrompt:\n${input.promptText}\n\nStudent's response:\n${input.essay}`,
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("evaluateWriting failed:", error);
      throw new AIUnavailableError();
    }
  }

  async evaluateSpeaking(
    input: SpeakingEvaluationInput,
  ): Promise<AIResult<import("./schemas").SpeakingEvaluationResult>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    const transcript = input.responses
      .map((r, i) => `[${r.part} — Q${i + 1}] ${r.question}\nCandidate: ${r.transcript}`)
      .join("\n\n");

    try {
      const message = await client.messages.parse({
        model: SPEAKING_MODEL,
        max_tokens: 4096,
        output_config: { effort: "medium", format: zodOutputFormat(speakingEvaluationSchema) },
        system: [
          { type: "text", text: SPEAKING_EXAMINER_SYSTEM, cache_control: { type: "ephemeral" } },
        ],
        messages: [{ role: "user", content: `Speaking test transcript:\n\n${transcript}` }],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("evaluateSpeaking failed:", error);
      throw new AIUnavailableError();
    }
  }

  async evaluateRewrite(
    input: RewriteEvaluationInput,
  ): Promise<AIResult<import("./schemas").RewriteEvaluationResult>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: WRITING_MODEL,
        max_tokens: 1024,
        output_config: { effort: "low", format: zodOutputFormat(rewriteEvaluationSchema) },
        system: [
          { type: "text", text: REWRITE_MENTOR_SYSTEM, cache_control: { type: "ephemeral" } },
        ],
        messages: [
          {
            role: "user",
            content: `Weakness: ${input.weakness}\nOriginal sentence: ${input.originalText}\nInstruction given to student: ${input.instruction}\n\nStudent's revision: ${input.studentRevision}`,
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("evaluateRewrite failed:", error);
      throw new AIUnavailableError();
    }
  }

  async chatWithCoach(input: CoachChatInput): Promise<AIResult<string>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.create({
        model: COACH_MODEL,
        max_tokens: 1024,
        output_config: { effort: "low" },
        system: [
          {
            type: "text",
            text: buildCoachSystemPrompt(input.context),
            cache_control: { type: "ephemeral" },
          },
        ],
        messages: input.messages.map((m) => ({ role: m.role, content: m.content })),
      });

      const textBlock = message.content.find((b) => b.type === "text");
      if (!textBlock || textBlock.type !== "text") throw new AIUnavailableError();

      return {
        result: textBlock.text,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("chatWithCoach failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateVocabularyWord(
    input: GenerateVocabularyWordInput,
  ): Promise<AIResult<import("./schemas").GeneratedVocabularyWord>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 1024,
        output_config: { effort: "low", format: zodOutputFormat(generatedVocabularyWordSchema) },
        system: [{ type: "text", text: VOCAB_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content:
              input.recentWords.length > 0
                ? `Words already on the platform — do not generate any of these:\n${input.recentWords.join(", ")}`
                : "Generate the first word for the platform's vocabulary bank.",
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateVocabularyWord failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateGrammarLesson(
    input: GenerateGrammarLessonInput,
  ): Promise<AIResult<import("./schemas").GeneratedGrammarLesson>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 2048,
        output_config: { effort: "medium", format: zodOutputFormat(generatedGrammarLessonSchema) },
        system: [{ type: "text", text: GRAMMAR_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content:
              input.recentTitles.length > 0
                ? `Existing lesson titles — never reuse one:\n${input.recentTitles.join(", ")}\n\nExisting categories:\n${input.recentCategories.join(", ")}`
                : "Generate the first lesson for the platform's grammar bank.",
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateGrammarLesson failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateWritingPrompt(
    input: GenerateWritingPromptInput,
  ): Promise<AIResult<import("./schemas").GeneratedWritingPrompt>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 1536,
        output_config: { effort: "medium", format: zodOutputFormat(generatedWritingPromptSchema) },
        system: [{ type: "text", text: WRITING_PROMPT_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content: `Module: ${input.module}\nTask type: ${input.type}${
              input.recentTitles.length > 0
                ? `\n\nExisting prompt titles — do not repeat the same topic:\n${input.recentTitles.join(", ")}`
                : ""
            }`,
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateWritingPrompt failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateAcademicTask1(
    input: GenerateAcademicTask1Input,
  ): Promise<AIResult<import("./schemas").GeneratedAcademicTask1>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 1536,
        output_config: { effort: "medium", format: zodOutputFormat(generatedAcademicTask1Schema) },
        system: [{ type: "text", text: ACADEMIC_TASK1_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content:
              input.recentTitles.length > 0
                ? `Existing chart titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
                : "Generate the first Academic Task 1 chart for the platform.",
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateAcademicTask1 failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateSpeakingPrompt(
    input: GenerateSpeakingPromptInput,
  ): Promise<AIResult<import("./schemas").GeneratedSpeakingPrompt>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 1024,
        output_config: { effort: "low", format: zodOutputFormat(generatedSpeakingPromptSchema) },
        system: [{ type: "text", text: SPEAKING_PROMPT_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content: `Part: ${input.part}${
              input.recentTopics.length > 0
                ? `\n\nExisting topics — do not repeat one:\n${input.recentTopics.join(", ")}`
                : ""
            }`,
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateSpeakingPrompt failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateReadingTest(
    input: GenerateReadingTestInput,
  ): Promise<AIResult<import("./schemas").GeneratedReadingTest>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 4096,
        output_config: { effort: "medium", format: zodOutputFormat(generatedReadingTestSchema) },
        system: [{ type: "text", text: READING_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content: `Module: ${input.module}${
              input.recentTitles.length > 0
                ? `\n\nExisting passage titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
                : ""
            }`,
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateReadingTest failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateListeningTest(
    input: GenerateListeningTestInput,
  ): Promise<AIResult<import("./schemas").GeneratedListeningTest>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 4096,
        output_config: { effort: "medium", format: zodOutputFormat(generatedListeningTestSchema) },
        system: [{ type: "text", text: LISTENING_GENERATOR_SYSTEM }],
        messages: [
          {
            role: "user",
            content:
              input.recentTitles.length > 0
                ? `Existing listening titles — do not repeat a topic:\n${input.recentTitles.join(", ")}`
                : "Generate the first listening section for the platform.",
          },
        ],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateListeningTest failed:", error);
      throw new AIUnavailableError();
    }
  }

  async generateStudyPlan(
    input: GenerateStudyPlanInput,
  ): Promise<AIResult<import("./schemas").GeneratedStudyPlan>> {
    const client = getClient();
    if (!client) throw new AIUnavailableError();

    try {
      const message = await client.messages.parse({
        model: CONTENT_MODEL,
        max_tokens: 2048,
        output_config: { effort: "medium", format: zodOutputFormat(generatedStudyPlanSchema) },
        system: [{ type: "text", text: STUDY_PLAN_GENERATOR_SYSTEM }],
        messages: [{ role: "user", content: buildStudyPlanUserMessage(input) }],
      });

      if (!message.parsed_output) throw new AIUnavailableError();

      return {
        result: message.parsed_output,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        model: message.model,
      };
    } catch (error) {
      if (error instanceof AIUnavailableError) throw error;
      console.error("generateStudyPlan failed:", error);
      throw new AIUnavailableError();
    }
  }
}
