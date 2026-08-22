import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Speaking Part 3 — Discussion",
  description:
    "What to expect in IELTS Speaking Part 3 — abstract discussion questions connected to your Part 2 topic, and how to develop stronger answers.",
  alternates: { canonical: "/ielts-speaking-part-3" },
};

export default function SpeakingPart3Page() {
  return (
    <SeoContentPage
      eyebrow="Speaking Part 3"
      title="IELTS Speaking Part 3 — the discussion"
      description="A 4–5 minute two-way discussion connected to your Part 2 topic, asking for opinions, comparisons, and analysis."
      sections={[
        {
          heading: "How Part 3 differs from Part 1",
          body: (
            <p>
              Where Part 1 asks about your personal experience, Part 3 asks broader, more
              abstract questions related to the Part 2 topic — often about society, trends, or
              comparisons between past and present. For example, after a Part 2 topic about a
              skill you&rsquo;d like to learn, Part 3 might ask about how technology has changed
              the way people learn skills in general.
            </p>
          ),
        },
        {
          heading: "What examiners are listening for",
          body: (
            <p>
              Part 3 is where higher-band candidates separate themselves — examiners want to
              hear you develop an idea, give reasons, consider a counterpoint, and use more
              complex grammar (conditionals, comparatives, hypotheticals) than in Part 1.
            </p>
          ),
        },
        {
          heading: "A simple structure for Part 3 answers",
          body: (
            <p>
              State your view, give a reason, add an example or a brief counterpoint, then a
              short conclusion. This keeps answers developed without rambling — and it&rsquo;s a
              structure that&rsquo;s easy to practice and internalize.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Is Part 3 harder than Part 1?",
          a: "Generally yes — it requires more abstract thinking and more complex language, and it's weighted more heavily toward Lexical Resource and Grammatical Range.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-speaking-part-1", label: "Speaking Part 1" },
        { href: "/ielts-speaking-part-2", label: "Speaking Part 2" },
        { href: "/ai-ielts-speaking-test", label: "AI Speaking Test" },
      ]}
    />
  );
}
