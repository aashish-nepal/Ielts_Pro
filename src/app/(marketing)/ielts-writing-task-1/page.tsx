import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Writing Task 1",
  description:
    "How IELTS Writing Task 1 is scored, what Academic and General Training candidates need to write, and how to practice with AI feedback.",
  alternates: { canonical: "/ielts-writing-task-1" },
};

export default function WritingTask1Page() {
  return (
    <SeoContentPage
      eyebrow="Writing Task 1"
      title="IELTS Writing Task 1 explained"
      description="Task 1 differs completely between Academic and General Training. Here's what each requires and how to practice."
      sections={[
        {
          heading: "Academic Task 1: describing visual data",
          body: (
            <p>
              You&rsquo;ll be given a graph, chart, table, process diagram, or map and asked to
              summarize the key information in at least 150 words, in about 20 minutes. You are
              not asked for your opinion — the goal is to accurately describe and compare the
              data, highlighting the most significant features rather than listing every number.
            </p>
          ),
        },
        {
          heading: "General Training Task 1: letter writing",
          body: (
            <p>
              You&rsquo;ll write a letter responding to a everyday situation — formal, semi-formal,
              or informal depending on the prompt — covering three bullet points in at least 150
              words. Common scenarios include complaints, requests, and explanations to a
              landlord, employer, or friend.
            </p>
          ),
        },
        {
          heading: "How Task 1 is scored",
          body: (
            <p>
              Both versions are scored on Task Achievement, Coherence &amp; Cohesion, Lexical
              Resource, and Grammatical Range &amp; Accuracy. For the Academic version, Task
              Achievement specifically rewards an overview statement and accurate reporting of
              key trends — not just describing every data point.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "How many words should Task 1 be?",
          a: "At least 150 words. Writing significantly less costs you marks; there's no upper limit, but Task 1 should take about 20 minutes, leaving 40 for Task 2.",
        },
        {
          q: "Do I need to give my opinion in Academic Task 1?",
          a: "No — Task 1 (Academic) is a factual summary of the given data, not an argumentative piece.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-writing-task-2", label: "Writing Task 2" },
        { href: "/ielts-writing-practice", label: "Writing Practice" },
        { href: "/ai-ielts-writing-checker", label: "AI Writing Checker" },
      ]}
    />
  );
}
