import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Grammar Lessons",
  description:
    "Short, focused IELTS grammar lessons on tenses, articles, conditionals, passive voice, and relative clauses — the grammar examiners actually look for.",
  alternates: { canonical: "/ielts-grammar" },
};

export default function GrammarLandingPage() {
  return (
    <SeoContentPage
      eyebrow="Grammar"
      title="Grammar lessons built around IELTS scoring"
      description="Short, focused lessons on the grammar patterns that most affect your Grammatical Range and Accuracy score."
      highlights={["Free to use", "Short, focused lessons", "Real IELTS-style examples"]}
      sections={[
        {
          heading: "Grammatical Range and Accuracy",
          body: (
            <p>
              This is one of four scored criteria in both Writing and Speaking. Examiners aren&rsquo;t
              just checking for errors — they&rsquo;re looking for a range of structures, including
              complex sentences (relative clauses, conditionals, passive voice) used accurately
              and naturally, not just simple sentences strung together.
            </p>
          ),
        },
        {
          heading: "Lessons cover",
          body: (
            <ul>
              <li>Tenses — including the difference between Present Perfect and Past Simple.</li>
              <li>Articles — a, an, the, and when to use none at all.</li>
              <li>Conditionals — for discussing cause and effect in Task 2 essays.</li>
              <li>Passive voice — common in Task 1 process and data description.</li>
              <li>Relative clauses — for combining ideas into more complex sentences.</li>
            </ul>
          ),
        },
      ]}
      faqs={[
        {
          q: "Is the grammar content free?",
          a: "Yes — grammar lessons are available on the Free plan.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-vocabulary", label: "Vocabulary" },
        { href: "/ielts-writing-practice", label: "Writing Practice" },
      ]}
    />
  );
}
