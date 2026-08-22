import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Speaking Part 1",
  description:
    "What to expect in IELTS Speaking Part 1 — common topics, question style, and how to practice with an AI examiner.",
  alternates: { canonical: "/ielts-speaking-part-1" },
};

export default function SpeakingPart1Page() {
  return (
    <SeoContentPage
      eyebrow="Speaking Part 1"
      title="IELTS Speaking Part 1 explained"
      description="The first 4–5 minutes of the speaking test — short questions about familiar, everyday topics."
      sections={[
        {
          heading: "What happens in Part 1",
          body: (
            <p>
              The examiner asks general questions about you and familiar topics — your home
              town, work or studies, family, hobbies, and daily routine. It&rsquo;s designed to
              settle you in before the more demanding Part 2 and Part 3.
            </p>
          ),
        },
        {
          heading: "How to answer well",
          body: (
            <p>
              Part 1 answers should be natural and conversational — two to three sentences per
              question, not a memorized paragraph. Add a small reason or detail rather than a
              one-word answer: instead of &ldquo;Yes, I like reading,&rdquo; try &ldquo;Yes, I
              read most nights before bed — mostly fiction, it helps me unwind.&rdquo;
            </p>
          ),
        },
        {
          heading: "Practice with real follow-up questions",
          body: (
            <p>
              Bandora&rsquo;s AI examiner asks a set of Part 1 questions per topic and scores
              your fluency, vocabulary, grammar, and pronunciation from your recorded, transcribed
              answers.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "What topics come up in Part 1?",
          a: "Common topics include hometown, work/study, family, hobbies, food, weather, and daily routine — always familiar, everyday subjects.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-speaking-part-2", label: "Speaking Part 2" },
        { href: "/ielts-speaking-part-3", label: "Speaking Part 3" },
        { href: "/ai-ielts-speaking-test", label: "AI Speaking Test" },
      ]}
    />
  );
}
