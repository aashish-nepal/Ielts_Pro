import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "Free IELTS Mock Test",
  description:
    "Take a full IELTS mock test across Listening, Reading, Writing, and Speaking, and get a combined AI-estimated overall band score.",
  alternates: { canonical: "/ielts-mock-test" },
};

export default function MockTestPage() {
  return (
    <SeoContentPage
      eyebrow="Mock Test"
      title="A full IELTS mock test, scored by AI"
      description="Complete all four skills — Listening, Reading, Writing, and Speaking — and get a combined estimated overall band, exactly like your real exam result."
      highlights={["All 4 skills", "Combined overall band", "Retake anytime"]}
      sections={[
        {
          heading: "Why take a full mock test",
          body: (
            <p>
              Practicing skills individually is useful, but your real IELTS result is a single
              overall band averaged across all four components. A full mock test tells you where
              you&rsquo;d realistically land today — and which skill is holding your overall
              score back.
            </p>
          ),
        },
        {
          heading: "How it works",
          body: (
            <p>
              Complete a Listening test, a Reading test, a Writing task, and a Speaking session —
              in any order, at your own pace. Once all four are done, your dashboard shows a
              combined estimated overall band using the same rounding rules as the real exam.
            </p>
          ),
        },
        {
          heading: "Track improvement over time",
          body: (
            <p>
              Retake any skill whenever you want — your combined band updates automatically, and
              your progress page shows the trend across every attempt.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Do I have to complete all four skills in one sitting?",
          a: "No — complete them at your own pace. Your combined band updates as soon as all four have at least one result.",
        },
        {
          q: "Is this an official IELTS score?",
          a: "No — it's an AI-estimated score for preparation purposes only, not affiliated with IDP, the British Council, or Cambridge Assessment English.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-practice", label: "All Practice" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
      ]}
    />
  );
}
