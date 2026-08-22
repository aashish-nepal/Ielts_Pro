import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Preparation in Vietnam",
  description:
    "A guide to preparing for IELTS in Vietnam — test format, common study-abroad destinations, and how to prepare effectively with AI-powered practice.",
  alternates: { canonical: "/ielts-vietnam" },
};

export default function IeltsVietnamPage() {
  return (
    <SeoContentPage
      eyebrow="Vietnam"
      title="IELTS preparation for students in Vietnam"
      description="IELTS is a common requirement for Vietnamese students applying to universities in Australia, the UK, Canada, and beyond — here's what to know."
      sections={[
        {
          heading: "Why IELTS matters for Vietnamese applicants",
          body: (
            <p>
              Australia, the UK, and Canada are among the most popular study destinations for
              Vietnamese students, and IELTS is widely accepted — and often required — for
              admission to universities in all three. Requirements vary by institution and
              program, so confirm the specific band score your target university expects before
              you set a study plan.
            </p>
          ),
        },
        {
          heading: "A different starting point than test-taking-heavy markets",
          body: (
            <p>
              Vietnamese school English curricula have expanded significantly in recent years,
              but many students still get more classroom exposure to reading and grammar than
              to spontaneous spoken practice. This often means Speaking and Listening — skills
              that reward real-time production and comprehension rather than memorized rules —
              need more deliberate, active practice than Reading or Writing.
            </p>
          ),
        },
        {
          heading: "Common challenges we see from Vietnamese candidates",
          body: (
            <ul>
              <li>
                Solid grammar knowledge that doesn&rsquo;t yet translate into fluent, natural
                Speaking answers under time pressure.
              </li>
              <li>
                Pronunciation patterns carried over from Vietnamese — particularly final
                consonant sounds — that can affect Speaking clarity even when vocabulary and
                grammar are strong.
              </li>
              <li>
                Writing essays that are accurate but stay safely simple, missing the more
                complex sentence structures that raise Grammatical Range scores.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to prepare effectively",
          body: (
            <p>
              Start with a diagnostic assessment to see your current level across all four
              skills, then prioritize speaking and listening practice if those are your weaker
              areas — they benefit most from active, regular practice rather than passive
              review. Reviewing detailed feedback after every attempt, rather than just
              repeating practice tests, is what actually moves your score.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Where can I take the official IELTS test in Vietnam?",
          a: "IELTS is administered in Vietnam through IDP and the British Council in several major cities. Test dates, fees, and locations change, so check their official websites for current information before registering.",
        },
        {
          q: "Should I take Academic or General Training IELTS?",
          a: "Academic is typically required for university admission; General Training is more common for migration or vocational pathways. Confirm the requirement with your specific university.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-university-requirements", label: "University Requirements" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-nigeria", label: "IELTS in Nigeria" },
        { href: "/ielts-nepal", label: "IELTS in Nepal" },
      ]}
    />
  );
}
