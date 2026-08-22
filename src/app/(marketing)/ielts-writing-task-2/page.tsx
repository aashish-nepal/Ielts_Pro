import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Writing Task 2",
  description:
    "How IELTS Writing Task 2 essays are scored, common question types, and how to practice with AI feedback on Task Response and argument structure.",
  alternates: { canonical: "/ielts-writing-task-2" },
};

export default function WritingTask2Page() {
  return (
    <SeoContentPage
      eyebrow="Writing Task 2"
      title="IELTS Writing Task 2 explained"
      description="Task 2 is worth twice as much as Task 1 and is the same for Academic and General Training — here's how to approach it."
      sections={[
        {
          heading: "What Task 2 asks for",
          body: (
            <p>
              You&rsquo;ll write a formal essay of at least 250 words in about 40 minutes,
              responding to a prompt on a general topic — education, technology, the
              environment, work, or society. Common formats include opinion essays, discuss-both-
              views essays, advantage/disadvantage essays, and problem/solution essays.
            </p>
          ),
        },
        {
          heading: "Why Task 2 matters more than Task 1",
          body: (
            <p>
              Task 2 counts for roughly twice the weight of Task 1 in your overall Writing band,
              so a stronger Task 2 response has a bigger impact on your score. Examiners look
              closely at whether you directly answer every part of the question, develop your
              ideas with relevant support, and organize your essay clearly with topic sentences.
            </p>
          ),
        },
        {
          heading: "Common mistakes",
          body: (
            <ul>
              <li>Memorized phrases and templates that don&rsquo;t fit the specific question.</li>
              <li>Ideas that are relevant but not fully developed or explained.</li>
              <li>Repeating the same vocabulary instead of varying word choice.</li>
              <li>Overly long or run-on sentences with grammar that breaks down under complexity.</li>
            </ul>
          ),
        },
      ]}
      faqs={[
        {
          q: "How is Task 2 scored?",
          a: "On the same four criteria as Task 1 — Task Response, Coherence & Cohesion, Lexical Resource, and Grammatical Range & Accuracy — but Task Response for Task 2 specifically assesses how fully and clearly you answer the exact question asked.",
        },
        {
          q: "Should I memorize essay templates?",
          a: "Templates can help with structure, but examiners are trained to spot memorized content that doesn't directly address the specific prompt — it's safer to practice building arguments flexibly.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-writing-task-1", label: "Writing Task 1" },
        { href: "/ielts-writing-practice", label: "Writing Practice" },
        { href: "/ai-ielts-writing-checker", label: "AI Writing Checker" },
      ]}
    />
  );
}
