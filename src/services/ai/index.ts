import { AnthropicProvider } from "./anthropic-provider";
import type { AIProvider } from "./types";

export const aiProvider: AIProvider = new AnthropicProvider();

export * from "./types";
export * from "./schemas";
