import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Practice — All Four Skills",
  description:
    "Free and Pro IELTS practice for Listening, Reading, Writing, and Speaking, with AI-estimated band scores and detailed feedback on every attempt.",
  alternates: { canonical: "/ielts-practice" },
};

export default function IeltsPracticePage() {
  return (
    <SeoContentPage
      eyebrow="IELTS Practice"
      title="Practice every IELTS skill in one place"
      description="Listening, Reading, Writing, and Speaking practice with instant AI feedback — built to mirror the real exam's timing, structure, and question types."
      highlights={["Free diagnostic test", "Original practice content", "AI band estimates"]}
      sections={[
        {
          heading: "Why practice on Bandora",
          body: (
            <p>
              Most IELTS candidates lose marks not because they lack English ability, but
              because they haven&rsquo;t practiced under real exam conditions or received
              specific feedback on their mistakes. Bandora combines timed, exam-style practice
              with AI evaluation that explains exactly what to fix — not just a score.
            </p>
          ),
        },
        {
          heading: "Choose your skill",
          body: (
            <ul>
              <li>
                <strong>Listening</strong> — full audio sections with a transcript revealed
                after submission.
              </li>
              <li>
                <strong>Reading</strong> — all official IELTS question types, from matching
                headings to summary completion.
              </li>
              <li>
                <strong>Writing</strong> — Task 1 and Task 2 prompts scored on all four IELTS
                writing criteria.
              </li>
              <li>
                <strong>Speaking</strong> — a 3-part AI examiner with follow-up questions and a
                full transcript.
              </li>
            </ul>
          ),
        },
        {
          heading: "How scoring works",
          body: (
            <p>
              Every attempt produces an AI-estimated band score, mapped to the same 0–9 scale
              used by the real exam. These are estimates for preparation purposes — not official
              IELTS results — but they&rsquo;re calibrated against real band descriptors so you
              can track genuine progress over time.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Is this free?",
          a: "Yes — the Free plan includes a diagnostic test, limited practice per skill, the band calculator, and vocabulary tools. Pro removes the monthly caps on AI writing and speaking evaluations and unlocks full mock tests.",
        },
        {
          q: "Is the content copied from real IELTS tests?",
          a: "No. All passages, audio, questions, and prompts are original content written specifically for this platform.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-reading-practice", label: "Reading Practice" },
        { href: "/ielts-listening-practice", label: "Listening Practice" },
        { href: "/ielts-writing-practice", label: "Writing Practice" },
        { href: "/ielts-speaking-practice", label: "Speaking Practice" },
        { href: "/ielts-mock-test", label: "Full Mock Test" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
      ]}
    />
  );
}
