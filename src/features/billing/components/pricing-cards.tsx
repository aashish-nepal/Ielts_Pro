"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { billingIntervals, pricingPlans, type BillingInterval } from "@/config/pricing";
import { createCheckoutSession } from "@/server/actions/billing";

export function PricingCards() {
  const router = useRouter();
  const { data: session } = useSession();
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [pending, startTransition] = useTransition();

  function handleUpgrade() {
    if (!session) {
      router.push("/register?redirect=/pricing");
      return;
    }
    startTransition(async () => {
      const result = await createCheckoutSession(interval);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if (result.url) window.location.href = result.url;
    });
  }

  return (
    <div>
      <div className="flex justify-center">
        <Tabs value={interval} onValueChange={(v) => setInterval(v as BillingInterval)}>
          <TabsList>
            {billingIntervals.map((i) => (
              <TabsTrigger key={i.id} value={i.id}>
                {i.label}
                {i.discountLabel && (
                  <span className="ml-1.5 text-xs text-primary">{i.discountLabel}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="mx-auto mt-10 grid max-w-2xl gap-6 sm:grid-cols-2">
        {pricingPlans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-2xl border p-6 ${
              plan.highlighted ? "border-primary bg-primary/3 shadow-md" : "border-border bg-card"
            }`}
          >
            <h3 className="font-semibold">{plan.name}</h3>
            <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
              {plan.id === "pro" && interval === "yearly"
                ? (plan.yearlyPriceLabel ?? plan.priceLabel)
                : plan.priceLabel}
              {plan.period && (
                <span className="font-sans text-base font-normal text-muted-foreground">
                  {interval === "yearly" && plan.id === "pro" ? "/yr" : plan.period}
                </span>
              )}
            </p>
            <ul className="mt-5 space-y-2.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2 text-sm">
                  <Check className="size-4 shrink-0 text-primary" />
                  <span className="text-foreground/90">{feature}</span>
                </li>
              ))}
            </ul>
            {plan.id === "pro" ? (
              <Button className="mt-6 w-full" onClick={handleUpgrade} disabled={pending}>
                {pending ? "Redirecting…" : "Upgrade to Pro"}
              </Button>
            ) : (
              <Button className="mt-6 w-full" variant="outline" asChild>
                <a href="/register">Get started free</a>
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
