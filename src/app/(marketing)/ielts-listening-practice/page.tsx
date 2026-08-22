import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Listening Practice",
  description:
    "Practice IELTS Listening with full audio sections, a timer, and a transcript revealed after you submit — with instant AI-estimated scoring.",
  alternates: { canonical: "/ielts-listening-practice" },
};

export default function ListeningPracticePage() {
  return (
    <SeoContentPage
      eyebrow="Listening"
      title="IELTS Listening practice with real audio sections"
      description="Full-length listening sections with original audio, timed questions, and a complete transcript after you submit."
      highlights={["Original audio content", "Transcript after submission", "Instant scoring"]}
      sections={[
        {
          heading: "What the IELTS Listening test covers",
          body: (
            <p>
              IELTS Listening has four sections, moving from an everyday conversation to an
              academic lecture. Question types include multiple choice, note completion, table
              completion, and matching — often testing whether you can catch specific details
              (names, numbers, dates) under time pressure.
            </p>
          ),
        },
        {
          heading: "How to improve your Listening band",
          body: (
            <p>
              The biggest wins usually come from learning to read the question paper ahead of
              the audio, predicting what kind of answer is expected (a number, a name, a single
              word), and practicing with a range of accents. Reviewing the transcript after each
              attempt — to see exactly where you lost the thread — is one of the fastest ways to
              improve.
            </p>
          ),
        },
        {
          heading: "Distraction-free test experience",
          body: (
            <p>
              Our listening player mirrors the real exam: play once, answer as you go, and
              submit when ready. After submission, you get your score, an estimated band, and
              the full transcript to review alongside your answers.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Can I replay the audio during a test?",
          a: "Our practice player currently allows replay so you can study specific sections — the real IELTS exam plays audio only once, so we recommend practicing without replaying as your exam date gets closer.",
        },
        {
          q: "Is the listening content copyrighted IELTS material?",
          a: "No — all audio and transcripts are original content created for this platform, not copied from Cambridge or official IELTS tests.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-practice", label: "All Practice" },
        { href: "/ielts-reading-practice", label: "Reading Practice" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
      ]}
    />
  );
}
