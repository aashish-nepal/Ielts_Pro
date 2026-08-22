import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "AI IELTS Writing Checker",
  description:
    "Check your IELTS essay with AI and get an estimated band score plus criterion-by-criterion feedback on Task Response, Coherence, Lexical Resource, and Grammar.",
  alternates: { canonical: "/ai-ielts-writing-checker" },
};

export default function AiWritingCheckerPage() {
  return (
    <SeoContentPage
      eyebrow="AI Writing Checker"
      title="Check your IELTS essay with AI"
      description="Paste or write your Task 1 or Task 2 response and get an estimated band, criterion scores, and sentence-level feedback in seconds."
      ctaHref="/practice/writing"
      ctaLabel="Check My Essay"
      highlights={["4 criterion scores", "Sentence-level corrections", "Not a rewrite tool"]}
      sections={[
        {
          heading: "What the checker evaluates",
          body: (
            <p>
              Your essay is scored on the same four criteria a real IELTS examiner uses: Task
              Response, Coherence &amp; Cohesion, Lexical Resource, and Grammatical Range &amp;
              Accuracy — each on the 0–9 band scale, calibrated against real IELTS band
              descriptors.
            </p>
          ),
        },
        {
          heading: "More than a grammar checker",
          body: (
            <p>
              Generic grammar checkers catch spelling and basic grammar errors, but they can&rsquo;t
              tell you whether your essay actually answers the question, whether your paragraphs
              are logically organized, or whether your vocabulary is precise enough for a Band 7.
              Our AI examiner is trained specifically on IELTS scoring criteria.
            </p>
          ),
        },
        {
          heading: "Built to teach, not just score",
          body: (
            <p>
              Rather than rewriting your essay for you, the checker identifies 3–5 specific
              weaknesses and gives you a short rewrite challenge for each — so you build the
              skill yourself instead of copying an AI-generated version.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "How accurate is the AI band score?",
          a: "It's calibrated against real IELTS band descriptors, but it's an estimate for preparation purposes — not an official IELTS score.",
        },
        {
          q: "How many essays can I check for free?",
          a: "The Free plan includes a limited number of AI writing evaluations per month. Pro removes the monthly cap.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-writing-practice", label: "Writing Practice" },
        { href: "/ielts-writing-task-2", label: "Writing Task 2" },
        { href: "/pricing", label: "Pricing" },
      ]}
    />
  );
}
