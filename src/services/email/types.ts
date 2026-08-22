export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
}

/**
 * Provider abstraction so the transactional email backend (Resend today)
 * can be swapped without touching call sites in server actions.
 */
export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}
