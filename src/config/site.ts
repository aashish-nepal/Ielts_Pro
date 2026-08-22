/**
 * Single source of truth for brand identity. Change the brand later by
 * editing this file only — no other file should hard-code the product name.
 */
export const siteConfig = {
  name: "Bandora",
  tagline: "Your AI IELTS Examiner & Coach",
  description:
    "AI-powered IELTS preparation: practice Listening, Reading, Writing and Speaking, get AI-estimated band scores, and follow a personalized study plan.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  legalName: "Bandora",
  supportEmail: "support@bandora.app",
  social: {
    twitter: "",
    facebook: "",
    instagram: "",
    linkedin: "",
  },
  markets: [
    "Nepal",
    "India",
    "Bangladesh",
    "Pakistan",
    "Vietnam",
    "Nigeria",
    "UAE",
    "Saudi Arabia",
  ],
} as const;

export const aiDisclaimer =
  "AI-estimated score for preparation purposes only — not an official IELTS result.";
