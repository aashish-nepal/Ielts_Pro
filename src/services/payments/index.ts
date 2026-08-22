import { StripePaymentProvider } from "./stripe-provider";
import type { PaymentProvider } from "./types";

class UnconfiguredPaymentProvider implements PaymentProvider {
  async createCheckout(): Promise<{ url: string }> {
    throw new Error("Payments are not configured — set STRIPE_SECRET_KEY to enable checkout.");
  }
  async createBillingPortalSession(): Promise<{ url: string }> {
    throw new Error("Payments are not configured — set STRIPE_SECRET_KEY to enable billing.");
  }
  async cancelSubscription(): Promise<void> {
    throw new Error("Payments are not configured — set STRIPE_SECRET_KEY to enable billing.");
  }
  async handleWebhook(): Promise<void> {
    throw new Error("Payments are not configured — set STRIPE_SECRET_KEY to enable webhooks.");
  }
}

export const paymentProvider: PaymentProvider = process.env.STRIPE_SECRET_KEY
  ? new StripePaymentProvider(process.env.STRIPE_SECRET_KEY)
  : new UnconfiguredPaymentProvider();

export type { PaymentProvider } from "./types";
