import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Writing Practice",
  description:
    "Practice IELTS Writing Task 1 and Task 2 with an AI examiner that scores Task Response, Coherence, Lexical Resource, and Grammar — with sentence-level feedback.",
  alternates: { canonical: "/ielts-writing-practice" },
};

export default function WritingPracticePage() {
  return (
    <SeoContentPage
      eyebrow="Writing"
      title="IELTS Writing practice with an AI examiner"
      description="Submit Task 1 or Task 2 responses and get detailed, criterion-by-criterion feedback — not just a score."
      highlights={["4 official criteria", "Sentence-level corrections", "Guided rewrite practice"]}
      sections={[
        {
          heading: "Task 1 and Task 2, Academic and General Training",
          body: (
            <p>
              Academic Task 1 asks you to describe a graph, chart, table, process, or map.
              General Training Task 1 asks you to write a letter. Task 2 — the same for both
              modules — is a 250-word argumentative essay. Bandora includes prompts for all four
              formats.
            </p>
          ),
        },
        {
          heading: "How AI scoring works",
          body: (
            <p>
              Your response is scored on the same four criteria a real examiner uses: Task
              Response, Coherence &amp; Cohesion, Lexical Resource, and Grammatical Range &amp;
              Accuracy — each on the 0–9 band scale. You get an estimated overall band plus
              specific strengths, weaknesses, paragraph-level notes, and sentence-level
              corrections.
            </p>
          ),
        },
        {
          heading: "The improvement loop",
          body: (
            <p>
              Feedback alone doesn&rsquo;t build skill — practice does. After every evaluation,
              Bandora highlights 3–5 specific weaknesses and gives you a short rewrite challenge
              for each one. You rewrite the sentence yourself, and the AI tells you whether it
              actually fixed the issue and why.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Does the AI rewrite my whole essay for me?",
          a: "No — that wouldn't help you improve. Feedback is specific and sentence-level, and the rewrite challenges are ones you complete yourself.",
        },
        {
          q: "How long does evaluation take?",
          a: "Most evaluations return within a few seconds to a minute, depending on load.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-writing-task-1", label: "Writing Task 1" },
        { href: "/ielts-writing-task-2", label: "Writing Task 2" },
        { href: "/ai-ielts-writing-checker", label: "AI Writing Checker" },
        { href: "/ielts-grammar", label: "Grammar" },
      ]}
    />
  );
}
