import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Speaking Part 2 — Cue Card",
  description:
    "How the IELTS Speaking Part 2 cue card works, the 1-minute prep timer, and how to structure a 2-minute answer.",
  alternates: { canonical: "/ielts-speaking-part-2" },
};

export default function SpeakingPart2Page() {
  return (
    <SeoContentPage
      eyebrow="Speaking Part 2"
      title="IELTS Speaking Part 2 — the cue card"
      description="You'll get a topic card, 1 minute to prepare notes, and up to 2 minutes to speak without interruption."
      sections={[
        {
          heading: "How the cue card works",
          body: (
            <p>
              The examiner hands you a card with a topic and 3–4 bullet points to cover (for
              example, &ldquo;Describe a skill you would like to learn&rdquo;). You get 1 minute
              to prepare, with a pencil and paper for notes, then speak for 1–2 minutes without
              the examiner interrupting.
            </p>
          ),
        },
        {
          heading: "How to use your 1 minute of prep time",
          body: (
            <p>
              Jot down 3–4 keywords per bullet point — not full sentences. The goal is a mental
              outline you can expand on naturally while speaking, not a script to read. Trying to
              write out full sentences usually wastes prep time and leads to a stilted, memorized-
              sounding answer.
            </p>
          ),
        },
        {
          heading: "Filling the full 2 minutes",
          body: (
            <p>
              Many candidates stop after 60–90 seconds. Practicing with a visible timer helps
              you build the habit of continuing until the examiner stops you — add specific
              details, examples, and how you felt about the experience to naturally extend your
              answer.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "What if I run out of things to say before 2 minutes?",
          a: "Add sensory details, a specific example, or how the topic made you feel — examiners are listening for range and development, not just correct facts.",
        },
        {
          q: "Can I ask the examiner questions?",
          a: "No — Part 2 is a monologue. The examiner will only briefly follow up with one or two rounding-off questions after you finish.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-speaking-part-1", label: "Speaking Part 1" },
        { href: "/ielts-speaking-part-3", label: "Speaking Part 3" },
        { href: "/ai-ielts-speaking-test", label: "AI Speaking Test" },
      ]}
    />
  );
}
