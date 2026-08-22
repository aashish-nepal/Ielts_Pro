"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createBillingPortalSession } from "@/server/actions/billing";

export function ManageBillingButton({ hasStripeCustomer }: { hasStripeCustomer: boolean }) {
  const [pending, startTransition] = useTransition();

  if (!hasStripeCustomer) {
    return (
      <Button variant="outline" asChild>
        <Link href="/pricing">Upgrade to Pro</Link>
      </Button>
    );
  }

  function handleClick() {
    startTransition(async () => {
      const result = await createBillingPortalSession();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if (result.url) window.location.href = result.url;
    });
  }

  return (
    <Button variant="outline" onClick={handleClick} disabled={pending}>
      {pending ? "Opening…" : "Manage billing"}
    </Button>
  );
}
