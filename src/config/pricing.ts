/**
 * Single source of truth for plan pricing and feature lists. UI components
 * must read from here rather than hard-coding prices or feature text.
 * Amounts are in whole currency units for display; billing itself uses
 * Stripe Price IDs (see .env.example) so this file never touches money
 * server-side — it is presentation-layer only.
 */

export type PlanId = "free" | "pro";
export type BillingInterval = "monthly" | "yearly";

export const pricingPlans: {
  id: PlanId;
  name: string;
  priceLabel: string;
  yearlyPriceLabel?: string;
  period?: string;
  highlighted?: boolean;
  features: string[];
}[] = [
  {
    id: "free",
    name: "Free",
    priceLabel: "$0",
    features: [
      "Diagnostic assessment",
      "Limited practice questions per skill",
      "3 AI writing evaluations / month",
      "1 AI speaking evaluation / month",
      "IELTS band calculator",
      "Vocabulary flashcards",
      "Basic progress tracking",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$12",
    yearlyPriceLabel: "$115",
    period: "/mo",
    highlighted: true,
    features: [
      "Unlimited AI writing evaluations",
      "Unlimited AI speaking evaluations",
      "Full-length mock tests",
      "Personalized daily study plan",
      "Advanced progress analytics",
      "Detailed mistake history",
      "AI personal coach",
      "Priority support",
    ],
  },
];

export const billingIntervals: { id: BillingInterval; label: string; discountLabel?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly", discountLabel: "Save ~20%" },
];

/** Free-tier usage caps enforced server-side in the AI usage service. */
export const freeTierLimits = {
  writingEvaluationsPerMonth: 3,
  speakingEvaluationsPerMonth: 1,
  mockTestsPerMonth: 1,
  coachMessagesPerMonth: 15,
};
