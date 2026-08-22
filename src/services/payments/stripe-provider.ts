import Stripe from "stripe";
import { prisma } from "@/server/db/client";
import { createNotification } from "@/lib/notifications";
import type { PaymentProvider } from "./types";
import type { BillingInterval } from "@/config/pricing";
import type { SubscriptionStatus } from "@prisma/client";

const STRIPE_STATUS_MAP: Record<string, SubscriptionStatus> = {
  active: "ACTIVE",
  trialing: "TRIALING",
  past_due: "PAST_DUE",
  canceled: "CANCELED",
  incomplete: "INCOMPLETE",
  incomplete_expired: "CANCELED",
  unpaid: "PAST_DUE",
};

function priceIdFor(interval: BillingInterval) {
  const id =
    interval === "yearly"
      ? process.env.STRIPE_PRICE_ID_PRO_YEARLY
      : process.env.STRIPE_PRICE_ID_PRO_MONTHLY;
  if (!id) throw new Error(`Missing Stripe price ID for ${interval} plan.`);
  return id;
}

export class StripePaymentProvider implements PaymentProvider {
  private stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey);
  }

  async createCheckout(input: {
    userId: string;
    userEmail: string;
    interval: BillingInterval;
    successUrl: string;
    cancelUrl: string;
  }) {
    const existing = await prisma.subscription.findUnique({ where: { userId: input.userId } });

    const session = await this.stripe.checkout.sessions.create({
      mode: "subscription",
      customer: existing?.providerCustomerId ?? undefined,
      customer_email: existing?.providerCustomerId ? undefined : input.userEmail,
      client_reference_id: input.userId,
      line_items: [{ price: priceIdFor(input.interval), quantity: 1 }],
      subscription_data: { metadata: { userId: input.userId } },
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
    });

    if (!session.url) throw new Error("Stripe did not return a checkout URL.");
    return { url: session.url };
  }

  async createBillingPortalSession(input: { customerId: string; returnUrl: string }) {
    const session = await this.stripe.billingPortal.sessions.create({
      customer: input.customerId,
      return_url: input.returnUrl,
    });
    return { url: session.url };
  }

  async cancelSubscription(providerSubscriptionId: string) {
    await this.stripe.subscriptions.update(providerSubscriptionId, {
      cancel_at_period_end: true,
    });
  }

  async handleWebhook(rawBody: string, signature: string) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not configured.");

    const event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;
        if (!userId || !session.subscription || !session.customer) break;

        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        const customerId = typeof session.customer === "string" ? session.customer : session.customer.id;

        const stripeSub = await this.stripe.subscriptions.retrieve(subscriptionId);
        const interval = stripeSub.items.data[0]?.price.recurring?.interval === "year" ? "YEARLY" : "MONTHLY";
        const periodEndUnix = (stripeSub.items.data[0] as { current_period_end?: number } | undefined)
          ?.current_period_end;

        await prisma.subscription.upsert({
          where: { userId },
          create: {
            userId,
            plan: "PRO",
            status: STRIPE_STATUS_MAP[stripeSub.status] ?? "ACTIVE",
            interval,
            provider: "stripe",
            providerCustomerId: customerId,
            providerSubscriptionId: subscriptionId,
            currentPeriodEnd: periodEndUnix ? new Date(periodEndUnix * 1000) : null,
          },
          update: {
            plan: "PRO",
            status: STRIPE_STATUS_MAP[stripeSub.status] ?? "ACTIVE",
            interval,
            provider: "stripe",
            providerCustomerId: customerId,
            providerSubscriptionId: subscriptionId,
            currentPeriodEnd: periodEndUnix ? new Date(periodEndUnix * 1000) : null,
            cancelAtPeriodEnd: false,
          },
        });

        await createNotification(
          userId,
          "SUBSCRIPTION",
          "You're on Pro",
          "Unlimited AI evaluations, full mock tests, and advanced analytics are now unlocked.",
        );
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const stripeSub = event.data.object as Stripe.Subscription;
        const local = await prisma.subscription.findUnique({
          where: { providerSubscriptionId: stripeSub.id },
        });
        if (!local) break;

        const isDeleted = event.type === "customer.subscription.deleted";
        const periodEndUnix = (stripeSub.items.data[0] as { current_period_end?: number } | undefined)
          ?.current_period_end;

        await prisma.subscription.update({
          where: { id: local.id },
          data: {
            plan: isDeleted ? "FREE" : "PRO",
            status: isDeleted ? "CANCELED" : (STRIPE_STATUS_MAP[stripeSub.status] ?? local.status),
            cancelAtPeriodEnd: stripeSub.cancel_at_period_end ?? false,
            currentPeriodEnd: periodEndUnix ? new Date(periodEndUnix * 1000) : local.currentPeriodEnd,
          },
        });

        if (isDeleted) {
          await createNotification(
            local.userId,
            "SUBSCRIPTION",
            "Subscription canceled",
            "Your Pro subscription has ended. You can resubscribe anytime from Settings.",
          );
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
        if (!customerId) break;

        const local = await prisma.subscription.findFirst({
          where: { providerCustomerId: customerId },
        });
        if (!local) break;

        await prisma.payment.upsert({
          where: { providerPaymentId: invoice.id ?? `${customerId}-${invoice.created}` },
          create: {
            userId: local.userId,
            provider: "stripe",
            providerPaymentId: invoice.id ?? `${customerId}-${invoice.created}`,
            amountCents: invoice.amount_paid,
            currency: invoice.currency.toUpperCase(),
            status: "SUCCEEDED",
            description: "Bandora Pro subscription",
          },
          update: {},
        });
        break;
      }

      default:
        break;
    }
  }
}
