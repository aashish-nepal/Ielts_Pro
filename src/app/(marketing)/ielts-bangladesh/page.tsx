import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Preparation in Bangladesh",
  description:
    "A guide to preparing for IELTS in Bangladesh — test format, common study-abroad destinations, and how to prepare effectively with AI-powered practice.",
  alternates: { canonical: "/ielts-bangladesh" },
};

export default function IeltsBangladeshPage() {
  return (
    <SeoContentPage
      eyebrow="Bangladesh"
      title="IELTS preparation for students in Bangladesh"
      description="IELTS is the most common English proficiency requirement for Bangladeshi students pursuing study or migration abroad — here's what to know."
      sections={[
        {
          heading: "Why IELTS matters for Bangladeshi applicants",
          body: (
            <p>
              Most universities in the UK, Australia, Canada, and several other popular
              destinations for Bangladeshi students require IELTS as proof of English
              proficiency, and it is also widely used for skilled migration pathways. Whether
              you need the Academic or General Training module depends on whether you&rsquo;re
              applying to a university program or a migration/work pathway — always confirm
              with your specific destination before you start preparing.
            </p>
          ),
        },
        {
          heading: "Planning your timeline",
          body: (
            <p>
              Official IELTS results typically take a little over a week to be released after
              your test date, and university application deadlines can be tight. Building in
              enough time for at least one retake — in case your first attempt doesn&rsquo;t hit
              your target band — is a common and sensible part of a realistic application
              timeline.
            </p>
          ),
        },
        {
          heading: "Common challenges we see from Bangladeshi candidates",
          body: (
            <ul>
              <li>
                Strong reading comprehension in academic texts, but slower reading speed under
                the strict Reading section time limit.
              </li>
              <li>
                Writing responses that are well-structured but rely on memorized phrases that
                don&rsquo;t quite fit the specific question asked.
              </li>
              <li>
                Limited opportunities to practice spontaneous spoken English before the
                Speaking test, leading to hesitation under time pressure.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to prepare effectively",
          body: (
            <p>
              A short diagnostic assessment early on tells you which skill is holding your
              overall band back, so you can focus your limited study time where it matters
              most, rather than reviewing everything equally. Regular timed practice — not just
              untimed reading or writing — builds the speed and stamina the real exam requires.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Where can I take the official IELTS test in Bangladesh?",
          a: "IELTS is administered in Bangladesh through IDP and the British Council. Test dates, fees, and locations change, so check their official websites for current information before registering.",
        },
        {
          q: "How long are IELTS results valid?",
          a: "IELTS results are generally considered valid for two years for most study and migration purposes — confirm the exact requirement with your specific university or visa authority.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-university-requirements", label: "University Requirements" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-india", label: "IELTS in India" },
        { href: "/ielts-pakistan", label: "IELTS in Pakistan" },
        { href: "/ielts-nepal", label: "IELTS in Nepal" },
      ]}
    />
  );
}
