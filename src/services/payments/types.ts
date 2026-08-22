import type { BillingInterval } from "@/config/pricing";

export type SubscriptionSnapshot = {
  plan: "FREE" | "PRO";
  status: string;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
};

/**
 * Provider abstraction so billing isn't hard-wired to Stripe. Every method
 * that mutates a subscription must be driven by a verified webhook event,
 * not the client's reported checkout result — checkCheckout()/handleWebhook()
 * are the only source of truth for "did this user actually pay."
 */
export interface PaymentProvider {
  createCheckout(input: {
    userId: string;
    userEmail: string;
    interval: BillingInterval;
    successUrl: string;
    cancelUrl: string;
  }): Promise<{ url: string }>;

  createBillingPortalSession(input: {
    customerId: string;
    returnUrl: string;
  }): Promise<{ url: string }>;

  cancelSubscription(providerSubscriptionId: string): Promise<void>;

  /** Verifies the webhook signature and applies the event to the local DB. */
  handleWebhook(rawBody: string, signature: string): Promise<void>;
}
