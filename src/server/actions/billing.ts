"use server";

import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { paymentProvider } from "@/services/payments";
import { siteConfig } from "@/config/site";
import type { BillingInterval } from "@/config/pricing";
import type { ActionResult } from "./auth";

export async function createCheckoutSession(
  interval: BillingInterval,
): Promise<ActionResult & { url?: string }> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return { ok: false, error: "You must be logged in." };
  }

  try {
    const { url } = await paymentProvider.createCheckout({
      userId: session.user.id,
      userEmail: session.user.email,
      interval,
      successUrl: `${siteConfig.url}/settings?checkout=success`,
      cancelUrl: `${siteConfig.url}/pricing`,
    });
    return { ok: true, url };
  } catch (error) {
    console.error("createCheckoutSession failed:", error);
    return {
      ok: false,
      error: "Checkout is not available right now. Please try again later.",
    };
  }
}

export async function createBillingPortalSession(): Promise<ActionResult & { url?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be logged in." };

  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });
  if (!subscription?.providerCustomerId) {
    return { ok: false, error: "No billing account found yet." };
  }

  try {
    const { url } = await paymentProvider.createBillingPortalSession({
      customerId: subscription.providerCustomerId,
      returnUrl: `${siteConfig.url}/settings`,
    });
    return { ok: true, url };
  } catch (error) {
    console.error("createBillingPortalSession failed:", error);
    return { ok: false, error: "Billing portal is not available right now." };
  }
}
