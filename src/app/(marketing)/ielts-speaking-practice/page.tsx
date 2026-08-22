import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Speaking Practice",
  description:
    "Practice IELTS Speaking with a realistic 3-part AI examiner — Part 1 questions, a Part 2 cue card, and Part 3 discussion — scored on all four speaking criteria.",
  alternates: { canonical: "/ielts-speaking-practice" },
};

export default function SpeakingPracticePage() {
  return (
    <SeoContentPage
      eyebrow="Speaking"
      title="IELTS Speaking practice with a realistic AI examiner"
      description="A full 3-part speaking test — Introduction, Cue Card, and Discussion — with a timer, transcript, and AI-estimated band score."
      highlights={["3-part exam structure", "Timed cue card", "Model answers"]}
      sections={[
        {
          heading: "The 3 parts of IELTS Speaking",
          body: (
            <ul>
              <li>
                <strong>Part 1 (4–5 minutes):</strong> short personal questions about familiar
                topics — home, work, study, hobbies.
              </li>
              <li>
                <strong>Part 2 (3–4 minutes):</strong> a cue card topic with 1 minute to
                prepare and up to 2 minutes to speak.
              </li>
              <li>
                <strong>Part 3 (4–5 minutes):</strong> a deeper discussion connected to the
                Part 2 topic.
              </li>
            </ul>
          ),
        },
        {
          heading: "How AI scoring works",
          body: (
            <p>
              Your recorded answers are scored on Fluency &amp; Coherence, Lexical Resource,
              Grammatical Range &amp; Accuracy, and Pronunciation — the same four criteria a
              real IELTS examiner uses. You get a full transcript, specific feedback per
              criterion, and a model answer for one of your weaker responses.
            </p>
          ),
        },
        {
          heading: "Practicing speaking out loud, not just writing answers",
          body: (
            <p>
              Many candidates over-prepare written answers and freeze when speaking live.
              Practicing out loud, under a timer, with your microphone builds the fluency and
              real-time thinking the actual exam requires.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Do I need a microphone?",
          a: "Yes — Bandora records your spoken answers and transcribes them live in supported browsers (Chrome and Edge). If your browser doesn't support live transcription, you can type your answer instead.",
        },
        {
          q: "Is pronunciation really scored by AI?",
          a: "Pronunciation feedback is currently estimated from your transcript's pacing and clarity signals rather than full phoneme-level audio analysis — this is clearly labeled in your results.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-speaking-part-1", label: "Speaking Part 1" },
        { href: "/ielts-speaking-part-2", label: "Speaking Part 2" },
        { href: "/ielts-speaking-part-3", label: "Speaking Part 3" },
        { href: "/ai-ielts-speaking-test", label: "AI Speaking Test" },
      ]}
    />
  );
}
