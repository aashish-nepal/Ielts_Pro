import { AnthropicProvider } from "./anthropic-provider";
import { GeminiProvider } from "./gemini-provider";
import type { AIProvider } from "./types";

/** AI_PROVIDER selects the vendor behind every AIProvider call — defaults to
 * Anthropic; set to "gemini" to use Gemini's free tier instead. Same
 * interface either way, no other call site needs to know which is active. */
export const aiProvider: AIProvider =
  process.env.AI_PROVIDER === "gemini" ? new GeminiProvider() : new AnthropicProvider();

export * from "./types";
export * from "./schemas";
