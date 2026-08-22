import type { Metadata } from "next";
import { Hero } from "@/components/marketing/hero";
import { TrustStrip } from "@/components/marketing/trust-strip";
import { FourSkills } from "@/components/marketing/four-skills";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FeatureShowcase } from "@/components/marketing/feature-showcase";
import {
  WritingVisual,
  SpeakingVisual,
  StudyPlanVisual,
  ProgressVisual,
} from "@/components/marketing/showcase-visuals";
import { PricingPreview } from "@/components/marketing/pricing-preview";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCta } from "@/components/marketing/final-cta";

export const metadata: Metadata = {
  title: "AI-Powered IELTS Preparation",
  description:
    "Practice IELTS Listening, Reading, Writing and Speaking with an AI examiner. Get instant estimated band scores, personalized feedback, and a study plan built for your target band.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <FourSkills />
      <HowItWorks />
      <FeatureShowcase
        eyebrow="AI Writing Examiner"
        title="Feedback that teaches, not just scores"
        description="Submit any Task 1 or Task 2 response and get criterion-by-criterion feedback — plus a guided rewrite challenge for your weakest sentences."
        points={[
          "Scored on Task Response, Coherence & Cohesion, Lexical Resource, and Grammar",
          "Sentence-level corrections, not a full rewrite of your essay",
          "3–5 targeted weaknesses with rewrite challenges you complete yourself",
        ]}
        visual={<WritingVisual />}
      />
      <FeatureShowcase
        eyebrow="AI Speaking Examiner"
        title="Practice speaking with a real examiner flow"
        description="A 3-part speaking test with natural follow-up questions, timed cue cards, and a full transcript with pronunciation feedback."
        points={[
          "Part 1, 2, and 3 structure with realistic timing",
          "Scored on Fluency, Lexical Resource, Grammar, and Pronunciation",
          "Model answers to see what a higher band response looks like",
        ]}
        visual={<SpeakingVisual />}
        reverse
      />
      <FeatureShowcase
        eyebrow="Personalized study plan"
        title="Know exactly what to practice today"
        description="Your plan adapts to your exam date, target band, and weakest skills — not a generic checklist."
        points={[
          "Daily, weekly, and monthly plans generated from your test history",
          "Complete, skip, or reschedule any task",
          "Recommendations update automatically as you improve",
        ]}
        visual={<StudyPlanVisual />}
      />
      <FeatureShowcase
        eyebrow="Progress you can see"
        title="Watch your estimated band move"
        description="Every attempt is tracked so you can see real trends across all four skills, not just a single score."
        points={[
          "Skill-by-skill breakdown updated after every test",
          "Streaks and XP to keep daily practice consistent",
          "Full history of past attempts and mistakes",
        ]}
        visual={<ProgressVisual />}
        reverse
      />
      <PricingPreview />
      <FaqSection />
      <FinalCta />
    </>
  );
}
