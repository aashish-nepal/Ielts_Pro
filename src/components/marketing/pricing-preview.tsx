import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "./section-heading";
import { pricingPlans } from "@/config/pricing";
import { Reveal } from "@/components/motion/reveal";
import { RevealGroup, RevealItem } from "@/components/motion/reveal-group";

export function PricingPreview() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Pricing"
          title="Start free. Upgrade when you need more."
          description="No fake scarcity, no hidden fees — just the practice and feedback you need."
        />
      </Reveal>
      <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2 max-w-2xl mx-auto">
        {pricingPlans.map((plan) => (
          <RevealItem
            key={plan.id}
            className={`rounded-2xl border p-6 ${
              plan.highlighted
                ? "border-primary bg-primary/3 shadow-md"
                : "border-border bg-card"
            }`}
          >
            <h3 className="font-semibold">{plan.name}</h3>
            <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
              {plan.priceLabel}
              {plan.period && (
                <span className="font-sans text-base font-normal text-muted-foreground">
                  {plan.period}
                </span>
              )}
            </p>
            <ul className="mt-5 space-y-2.5">
              {plan.features.slice(0, 5).map((feature) => (
                <li key={feature} className="flex gap-2 text-sm">
                  <Check className="size-4 shrink-0 text-primary" />
                  <span className="text-foreground/90">{feature}</span>
                </li>
              ))}
            </ul>
            <Button
              className="mt-6 w-full"
              variant={plan.highlighted ? "default" : "outline"}
              asChild
            >
              <Link href={plan.id === "free" ? "/register" : "/pricing"}>
                {plan.id === "free" ? "Get started free" : "View Pro plans"}
              </Link>
            </Button>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
