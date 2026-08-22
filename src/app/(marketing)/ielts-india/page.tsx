import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Preparation in India",
  description:
    "A guide to preparing for IELTS in India — test format, choosing IELTS vs. other English tests, and how to prepare effectively with AI-powered practice.",
  alternates: { canonical: "/ielts-india" },
};

export default function IeltsIndiaPage() {
  return (
    <SeoContentPage
      eyebrow="India"
      title="IELTS preparation for students in India"
      description="India has one of the largest IELTS test-taking populations in the world — here's what to know before you start preparing."
      sections={[
        {
          heading: "IELTS vs. other English tests",
          body: (
            <p>
              Indian students preparing for study abroad or migration often compare IELTS
              against alternatives like TOEFL, PTE Academic, or the Duolingo English Test.
              Requirements vary by university and visa category, so always confirm which
              specific test — and which IELTS module, Academic or General Training — your
              target institution or visa pathway accepts before you commit to a preparation
              plan.
            </p>
          ),
        },
        {
          heading: "Test availability and booking",
          body: (
            <p>
              Because demand is high, popular test dates and centers in major Indian cities can
              fill up weeks in advance, especially during peak intake seasons (leading up to
              typical September and January university intakes). Booking early and confirming
              your test center location well ahead of time is worth building into your
              timeline — check the official IDP IELTS or British Council India websites for
              current test dates, fees, and locations.
            </p>
          ),
        },
        {
          heading: "Common challenges we see from Indian candidates",
          body: (
            <ul>
              <li>
                Strong grammar and vocabulary knowledge that doesn&rsquo;t translate into fluent,
                natural-sounding Speaking answers under time pressure.
              </li>
              <li>
                Writing Task 2 essays that are grammatically correct but rely on generic,
                template-style arguments rather than directly answering the specific question.
              </li>
              <li>
                Under-practicing Listening with a range of accents, since exposure is often
                limited to one variety of spoken English.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to prepare effectively",
          body: (
            <p>
              Start with a diagnostic assessment to see where you stand across all four skills,
              then prioritize your weakest area rather than spreading study time evenly.
              Speaking practice out loud — not just writing out answers — and reviewing
              detailed feedback after each attempt tend to produce faster improvement than
              passive revision.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Where can I take the official IELTS test in India?",
          a: "IELTS is administered across many cities in India through IDP and the British Council. Test dates, fees, and locations change, so check their official websites for current information before registering.",
        },
        {
          q: "Should I take IELTS Academic or General Training?",
          a: "Academic is typically required for university admission; General Training is more common for migration or some vocational pathways. Confirm the requirement with your specific university or visa route.",
        },
        {
          q: "Is Bandora affiliated with IDP or the British Council?",
          a: "No — Bandora is an independent AI-powered preparation platform and is not affiliated with, endorsed by, or officially connected to IDP, the British Council, or Cambridge Assessment English.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-university-requirements", label: "University Requirements" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-nepal", label: "IELTS in Nepal" },
        { href: "/ielts-bangladesh", label: "IELTS in Bangladesh" },
        { href: "/ielts-pakistan", label: "IELTS in Pakistan" },
      ]}
    />
  );
}
