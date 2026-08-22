import type { Metadata } from "next";
import { SeoContentPage } from "@/components/marketing/seo-content-page";

export const metadata: Metadata = {
  title: "IELTS Vocabulary Builder",
  description:
    "Build IELTS-relevant vocabulary with spaced-repetition flashcards — meanings, examples, synonyms, and antonyms for band 6.5+ words.",
  alternates: { canonical: "/ielts-vocabulary" },
};

export default function VocabularyLandingPage() {
  return (
    <SeoContentPage
      eyebrow="Vocabulary"
      title="Build IELTS vocabulary that sticks"
      description="Spaced-repetition flashcards covering academic vocabulary that actually raises your Lexical Resource score — not just word lists you forget by tomorrow."
      highlights={["Spaced repetition", "Band-tagged difficulty", "Free to use"]}
      sections={[
        {
          heading: "Why vocabulary matters for your band score",
          body: (
            <p>
              Lexical Resource is one of four scored criteria in both Writing and Speaking.
              Repeating the same basic words — &ldquo;good,&rdquo; &ldquo;bad,&rdquo;
              &ldquo;important&rdquo; — caps your score regardless of how well-organized your
              ideas are. Precise, natural vocabulary is one of the fastest ways to move from a
              Band 6 to a Band 7.
            </p>
          ),
        },
        {
          heading: "How spaced repetition works",
          body: (
            <p>
              Each word you review is scheduled to come back right before you&rsquo;re likely to
              forget it — sooner for words you find hard, later for ones you know well. This is
              far more efficient than re-reading a static word list, and it&rsquo;s the same
              principle behind tools like Anki.
            </p>
          ),
        },
        {
          heading: "Every word includes",
          body: (
            <ul>
              <li>A clear meaning and an example sentence in an IELTS-relevant context.</li>
              <li>Synonyms and antonyms, so you can vary your word choice naturally.</li>
              <li>Part of speech and pronunciation.</li>
              <li>A difficulty tag so you can focus on words matched to your target band.</li>
            </ul>
          ),
        },
      ]}
      faqs={[
        {
          q: "Is the vocabulary tool free?",
          a: "Yes — flashcards and vocabulary review are available on the Free plan.",
        },
      ]}
      relatedLinks={[
        { href: "/ielts-grammar", label: "Grammar" },
        { href: "/ielts-writing-practice", label: "Writing Practice" },
      ]}
    />
  );
}
