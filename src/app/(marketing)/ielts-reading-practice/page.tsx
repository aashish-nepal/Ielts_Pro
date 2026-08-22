import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Reading Practice",
  description:
    "Practice IELTS Reading with passage-based questions covering every official question type — matching headings, True/False/Not Given, summary completion, and more.",
  alternates: { canonical: "/ielts-reading-practice" },
};

export default function ReadingPracticePage() {
  return (
    <SeoContentPage
      eyebrow="Reading"
      title="IELTS Reading practice with instant scoring"
      description="Timed, passage-based reading tests covering every official IELTS question type, with explanations for every answer."
      highlights={["All 12 question types", "Instant scoring", "Explanations for every answer"]}
      sections={[
        {
          heading: "IELTS Reading question types",
          body: (
            <p>
              The IELTS Reading test uses a mix of question formats across three passages.
              Bandora&rsquo;s question engine supports every official type: multiple choice,
              True/False/Not Given, Yes/No/Not Given, matching headings, matching information,
              matching features, sentence completion, summary completion, note completion,
              table completion, flow-chart completion, and diagram labeling.
            </p>
          ),
        },
        {
          heading: "How to improve your Reading band",
          body: (
            <p>
              Most Reading mistakes come from three places: misreading exact wording in
              True/False/Not Given questions, running out of time on the third passage, and
              missing paraphrased matches between the question and the passage. Practicing
              under a real timer — and reviewing exactly why each wrong answer was wrong — is
              the fastest way to close those gaps.
            </p>
          ),
        },
        {
          heading: "What you get after each test",
          body: (
            <ul>
              <li>An AI-estimated band score based on your raw score out of 40.</li>
              <li>A question-by-question review with the correct answer and an explanation.</li>
              <li>Your Reading band tracked over time on your progress dashboard.</li>
            </ul>
          ),
        },
      ]}
      faqs={[
        {
          q: "How is my Reading score converted to a band?",
          a: "Your raw score (number correct out of 40) is converted using the same approximate scale published across IELTS preparation resources — see our band calculator for the full table.",
        },
        {
          q: "Is Academic Reading different from General Training Reading?",
          a: "Yes — during onboarding you choose Academic or General Training, and your practice content and band conversion adjust accordingly.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-practice", label: "All Practice" },
        { href: "/ielts-listening-practice", label: "Listening Practice" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-vocabulary", label: "Vocabulary" },
      ]}
    />
  );
}
