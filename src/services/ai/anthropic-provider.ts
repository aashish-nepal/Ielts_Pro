import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import {
  rewriteEvaluationSchema,
  speakingEvaluationSchema,
  writingEvaluationSchema,
} from "./schemas";
import {
  AIUnavailableError,
  type AIProvider,
  type AIResult,
  type CoachChatInput,
  type RewriteEvaluationInput,
  type SpeakingEvaluationInput,
  type WritingEvaluationInput,
} from "./types";

const WRITING_EXAMINER_SYSTEM = `You are an IELTS Writing examiner. Score the student's response exactly as a
real IELTS examiner would, using the four official criteria: Task Response,
Coherence & Cohesion, Lexical Resource, and Grammatical Range & Accuracy —
each on the standard 0-9 band scale, in 0.5 increments.

Your feedback exists to teach, not just to score:
- Never rewrite the whole essay. Point at specific sentences and explain what's wrong.
- List 3-5 concrete weaknesses, each paired with the exact original sentence and a
  short instruction for how the student could rewrite it themselves (do not write
  the rewrite for them — that is a separate exercise).
- Grammar/sentence corrections should be surgical: quote the problem phrase, give a
  corrected version, and explain the rule in one sentence.
- Be honest about weaknesses even for strong essays, and honest about strengths even
  for weak ones.

Calibrate strictly to real IELTS band descriptors — do not grade on a curve, and do
not inflate scores to be encouraging.`;

const SPEAKING_EXAMINER_SYSTEM = `You are an IELTS Speaking examiner reviewing a transcript of a candidate's
3-part speaking test (Part 1 personal questions, Part 2 cue card, Part 3
discussion). Score on the four official criteria: Fluency & Coherence,
Lexical Resource, Grammatical Range & Accuracy, and Pronunciation — each
0-9 in 0.5 increments.

Pronunciation must be assessed from the transcript's textual signals only
(hesitation markers, filler words, sentence pacing implied by punctuation) —
you do not have audio. Be explicit in pronunciationNotes that this is a
transcript-based estimate, not a phoneme-level analysis.

Give a model answer to one of the weaker responses so the student can see what
a higher-band answer looks like for that exact question.`;

const REWRITE_MENTOR_SYSTEM = `You are helping an IELTS student practice fixing a specific weakness in their
own writing. You will be given the weakness, the original flawed sentence, an
instruction the student was given, and the student's attempted revision.
Judge only whether the revision actually fixes the stated weakness — do not
grade the whole essay. Be specific about why it does or doesn't work.`;

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

const WRITING_MODEL = process.env.AI_WRITING_MODEL ?? "claude-opus-5";
const SPEAKING_MODEL = process.env.AI_SPEAKING_MODEL ?? "claude-opus-5";
const COACH_MODEL = process.env.AI_COACH_MODEL ?? "claude-opus-5";

function buildCoachSystemPrompt(context: CoachChatInput["context"]) {
  const parts = [
    `You are a personal IELTS coach inside the Bandora platform. Give specific,`,
    `actionable advice grounded in the student's actual data below — never generic`,
    `tips they could get anywhere. Keep replies conversational and concise (usually`,
    `under 150 words unless they ask for a detailed plan). Always make clear that`,
    `any band figures you cite are AI estimates, not official IELTS scores.`,
    ``,
    `Student's current data:`,
    `- Target band: ${context.targetBand ?? "not set"}`,
    `- Current estimated overall band: ${context.currentBand ?? "not yet assessed"}`,
    `- Listening: ${context.skillScores.listening ?? "untested"}`,
    `- Reading: ${context.skillScores.reading ?? "untested"}`,
    `- Writing: ${context.skillScores.writing ?? "untested"}`,
    `- Speaking: ${context.skillScores.speaking ?? "untested"}`,
    `- Self-reported weakest skill: ${context.weakestSkill ?? "unknown"}`,
    `- Exam date: ${context.examDate ?? "not set"}`,
  ];
  return parts.join("\n");
}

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
}
