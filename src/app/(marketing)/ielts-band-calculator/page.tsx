import type { Metadata } from "next";
import { BandCalculatorTool } from "@/features/band-calculator/components/band-calculator-tool";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "IELTS Band Score Calculator",
  description:
    "Calculate your estimated overall IELTS band score from your Listening, Reading, Writing, and Speaking results using the official rounding rules.",
  alternates: { canonical: "/ielts-band-calculator" },
};

export default function BandCalculatorPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          IELTS Band Score Calculator
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Enter your Listening and Reading raw scores plus your Writing and Speaking
          bands to estimate your overall IELTS score.
        </p>
      </div>

      <div className="mt-10">
        <BandCalculatorTool />
      </div>

      <article className="prose prose-neutral dark:prose-invert mx-auto mt-16 max-w-3xl">
        <h2>How IELTS band scores are calculated</h2>
        <p>
          IELTS reports four individual scores — Listening, Reading, Writing, and
          Speaking — each on a band scale from 0 to 9. Listening and Reading are
          scored from a raw number of correct answers (out of 40) which is converted
          to a band score using a conversion table. Writing and Speaking are assessed
          directly by an examiner against detailed band descriptors, so there is no
          raw score to convert.
        </p>

        <h2>How the overall band is rounded</h2>
        <p>
          Your overall band score is the average of the four component scores,
          rounded according to IELTS rules: averages ending in <strong>.25</strong>{" "}
          round up to the next half band, and averages ending in{" "}
          <strong>.75</strong> round up to the next whole band. Averages already
          ending in .0 or .5 are not changed.
        </p>

        <h2>Academic vs. General Training Reading</h2>
        <p>
          The Reading conversion table differs slightly between Academic and General
          Training — General Training Reading is generally considered a little more
          forgiving at the same raw score, since its passages are typically shorter
          and more accessible.
        </p>

        <p className="text-sm text-muted-foreground">
          The conversion tables used here are the commonly published approximations
          used across IELTS preparation resources — {siteConfig.name} is not
          affiliated with IDP, the British Council, or Cambridge Assessment English,
          and the exact conversion used in any real test administration is not
          published and can vary slightly. Use this tool to estimate your band for
          practice purposes only.
        </p>
      </article>
    </div>
  );
}
