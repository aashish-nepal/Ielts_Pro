import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Preparation in Nepal",
  description:
    "A guide to preparing for IELTS in Nepal — test format, common study-abroad destinations, and how to prepare effectively with AI-powered practice.",
  alternates: { canonical: "/ielts-nepal" },
};

export default function IeltsNepalPage() {
  return (
    <SeoContentPage
      eyebrow="Nepal"
      title="IELTS preparation for students in Nepal"
      description="IELTS is the most widely used English test for Nepali students applying to study abroad — here's what to know before you start preparing."
      sections={[
        {
          heading: "Why Nepali students take IELTS",
          body: (
            <p>
              IELTS is required by most universities in the UK, Australia, Canada, and the
              United States, as well as for many visa applications to English-speaking
              countries. Both the Academic module (for university admission) and General
              Training module (often used for migration and some vocational programs) are
              offered — check with your intended university or visa authority which one you
              need before you register.
            </p>
          ),
        },
        {
          heading: "Test format at a glance",
          body: (
            <p>
              IELTS tests four skills — Listening, Reading, Writing, and Speaking — with the
              Listening, Reading, and Writing sections typically completed in one sitting, and
              the Speaking test scheduled either the same day or on a nearby date, usually
              face-to-face with an examiner. Both computer-delivered and paper-based formats are
              generally available; availability, exact fees, and test dates in Nepal are set by
              the official IELTS test centers, so always confirm current details directly with
              IDP or the British Council before registering.
            </p>
          ),
        },
        {
          heading: "Common mistakes we see from Nepali candidates",
          body: (
            <ul>
              <li>
                Focusing heavily on grammar drills while under-practicing timed, full-length
                tests — time pressure is often the real challenge on exam day.
              </li>
              <li>
                Memorizing Speaking answers word-for-word, which examiners are trained to
                recognize and which lowers Fluency and Coherence scores.
              </li>
              <li>
                Not reviewing mistakes after a practice test — repeating the same errors across
                multiple attempts without targeted feedback.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to prepare effectively",
          body: (
            <p>
              Start with a diagnostic assessment to understand your current level across all
              four skills, then focus your limited study time on your weakest area rather than
              practicing everything equally. Regular, shorter practice sessions with detailed
              feedback tend to produce better results than infrequent, unreviewed full mock
              tests.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Where can I take the official IELTS test in Nepal?",
          a: "IELTS is administered in Nepal through authorized test centers (IDP and/or the British Council). Test dates, fees, and locations change, so check the official IDP IELTS or British Council websites for current information before registering.",
        },
        {
          q: "Should I take Academic or General Training IELTS?",
          a: "Academic is typically required for university admission; General Training is more common for migration or some vocational programs. Confirm the requirement with your specific university or visa pathway.",
        },
        {
          q: "Is Bandora affiliated with IDP or the British Council?",
          a: "No — Bandora is an independent AI-powered preparation platform and is not affiliated with, endorsed by, or officially connected to IDP, the British Council, or Cambridge Assessment English.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-university-requirements", label: "University Requirements" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-practice", label: "All Practice" },
        { href: "/ielts-india", label: "IELTS in India" },
        { href: "/ielts-bangladesh", label: "IELTS in Bangladesh" },
        { href: "/ielts-pakistan", label: "IELTS in Pakistan" },
      ]}
    />
  );
}
