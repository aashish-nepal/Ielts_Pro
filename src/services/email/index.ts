import { ConsoleEmailProvider, ResendEmailProvider } from "./resend-provider";
import type { EmailProvider } from "./types";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM ?? "Bandora <hello@bandora.app>";

export const emailProvider: EmailProvider = apiKey
  ? new ResendEmailProvider(apiKey, from)
  : new ConsoleEmailProvider();

export * from "./templates";
export type { EmailMessage, EmailProvider } from "./types";
