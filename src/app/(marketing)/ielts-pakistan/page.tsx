import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Preparation in Pakistan",
  description:
    "A guide to preparing for IELTS in Pakistan — test format, Academic vs General Training, and how to prepare effectively with AI-powered practice.",
  alternates: { canonical: "/ielts-pakistan" },
};

export default function IeltsPakistanPage() {
  return (
    <SeoContentPage
      eyebrow="Pakistan"
      title="IELTS preparation for students in Pakistan"
      description="From university admission to skilled migration, IELTS is one of the most widely required English tests for Pakistani applicants — here's what to know."
      sections={[
        {
          heading: "Academic vs. General Training",
          body: (
            <p>
              Pakistani candidates use IELTS for two quite different purposes: university
              admission (Academic module) and skilled migration or some work/vocational
              pathways (General Training). The two modules test different Reading and Writing
              content, so confirm which one your specific university or visa pathway requires
              before you begin preparing — practicing the wrong module wastes valuable study
              time.
            </p>
          ),
        },
        {
          heading: "Test format at a glance",
          body: (
            <p>
              All candidates take the same Listening and Speaking tests regardless of module.
              Listening, Reading, and Writing are usually completed in one sitting, with
              Speaking scheduled separately, often face-to-face with an examiner. Confirm
              current test dates, fees, and computer-delivered vs. paper-based availability
              directly with IDP or the British Council in Pakistan.
            </p>
          ),
        },
        {
          heading: "Common challenges we see from Pakistani candidates",
          body: (
            <ul>
              <li>
                Confident spoken English in familiar contexts, but difficulty sustaining longer,
                more abstract answers in Speaking Part 3.
              </li>
              <li>
                Writing Task 1 (Academic) responses that describe every data point instead of
                highlighting the most significant trends, which costs Task Achievement marks.
              </li>
              <li>
                Applying the same essay structure to every Task 2 prompt regardless of what the
                specific question actually asks.
              </li>
            </ul>
          ),
        },
        {
          heading: "How to prepare effectively",
          body: (
            <p>
              Take a diagnostic assessment first to identify your weakest skill, then dedicate
              the bulk of your study time there. Practicing under real exam timing — and
              reviewing exactly why each mistake happened — builds more genuine improvement than
              passive review of grammar rules alone.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Where can I take the official IELTS test in Pakistan?",
          a: "IELTS is administered in Pakistan through IDP and the British Council. Test dates, fees, and locations change, so check their official websites for current information before registering.",
        },
        {
          q: "Do I need Academic or General Training IELTS?",
          a: "Academic is typically required for university admission; General Training is more common for migration or certain vocational programs. Confirm the exact requirement with your specific university or visa pathway.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-university-requirements", label: "University Requirements" },
        { href: "/ielts-band-calculator", label: "Band Calculator" },
        { href: "/ielts-india", label: "IELTS in India" },
        { href: "/ielts-bangladesh", label: "IELTS in Bangladesh" },
        { href: "/ielts-nepal", label: "IELTS in Nepal" },
      ]}
    />
  );
}
