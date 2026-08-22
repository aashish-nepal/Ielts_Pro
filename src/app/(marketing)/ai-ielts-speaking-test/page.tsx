import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "AI IELTS Speaking Test",
  description:
    "Take a realistic 3-part AI IELTS speaking test — record your answers, get a transcript, and receive an estimated band score with detailed feedback.",
  alternates: { canonical: "/ai-ielts-speaking-test" },
};

export default function AiSpeakingTestPage() {
  return (
    <SeoContentPage
      eyebrow="AI Speaking Test"
      title="Practice speaking with an AI IELTS examiner"
      description="A realistic 3-part speaking test — Introduction, Cue Card, and Discussion — with recording, transcription, and detailed AI feedback."
      ctaHref="/practice/speaking"
      ctaLabel="Start Speaking Test"
      highlights={["Full 3-part structure", "Live transcription", "Model answers"]}
      sections={[
        {
          heading: "Why practice speaking with AI",
          body: (
            <p>
              Speaking practice is hard to do alone — you need a partner who asks real IELTS-
              style questions and gives structured feedback. An AI examiner is available any
              time, asks the right question types for each part, and scores you consistently
              against the same criteria every time.
            </p>
          ),
        },
        {
          heading: "How it works",
          body: (
            <p>
              You&rsquo;ll go through Part 1 (personal questions), Part 2 (a cue card with a
              1-minute prep timer and up to 2 minutes to speak), and Part 3 (a discussion
              connected to your Part 2 topic) — recording each answer with your microphone.
            </p>
          ),
        },
        {
          heading: "What you get afterward",
          body: (
            <p>
              A full transcript of your answers, an estimated band for Fluency &amp; Coherence,
              Lexical Resource, Grammatical Range &amp; Accuracy, and Pronunciation, specific
              strengths and weaknesses, and a model answer for one of your responses.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "What do I need to take the AI speaking test?",
          a: "A microphone and a browser that supports live speech transcription (Chrome or Edge work best). If your browser doesn't support it, you can type your answers instead.",
        },
        {
          q: "Is pronunciation really assessed?",
          a: "Pronunciation feedback is currently estimated from transcript-level signals like pacing and hesitation rather than full phoneme-level audio analysis — this is clearly labeled in your results.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-speaking-practice", label: "Speaking Practice" },
        { href: "/ielts-speaking-part-2", label: "Speaking Part 2" },
        { href: "/pricing", label: "Pricing" },
      ]}
    />
  );
}
