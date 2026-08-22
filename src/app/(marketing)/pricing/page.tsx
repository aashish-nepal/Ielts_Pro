import type { Metadata } from "next";
import { PricingCards } from "@/features/billing/components/pricing-cards";
import { FaqSection } from "@/components/marketing/faq-section";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for AI-powered IELTS preparation. Start free, upgrade to Pro for unlimited AI evaluations.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Start free. Upgrade when you need unlimited AI feedback.
        </p>
      </div>
      <div className="mt-12">
        <PricingCards />
      </div>
      <FaqSection />
    </div>
  );
}
