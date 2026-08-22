import { SectionHeading } from "./section-heading";
import { Reveal } from "@/components/motion/reveal";
import { RevealGroup, RevealItem } from "@/components/motion/reveal-group";

const steps = [
  {
    step: "1",
    title: "Take the diagnostic",
    description: "A short assessment estimates your current band across all four skills.",
  },
  {
    step: "2",
    title: "Practice with purpose",
    description: "Your dashboard recommends what to practice next based on your weakest areas.",
  },
  {
    step: "3",
    title: "Get AI feedback",
    description: "Every writing and speaking submission gets detailed, criterion-by-criterion feedback.",
  },
  {
    step: "4",
    title: "Track your progress",
    description: "Watch your estimated band move toward your target as you close each gap.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-muted/30 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading eyebrow="How it works" title="Practice. Get evaluated. Fix your mistakes." />
        </Reveal>
        <RevealGroup className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ step, title, description }) => (
            <RevealItem key={step}>
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {step}
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
