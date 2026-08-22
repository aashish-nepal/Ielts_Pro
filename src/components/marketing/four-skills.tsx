import { Headphones, BookOpen, PenLine, Mic } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "@/components/motion/reveal";
import { RevealGroup, RevealItem } from "@/components/motion/reveal-group";

const skills = [
  {
    icon: Headphones,
    title: "Listening",
    description:
      "Full-length audio sections with original recordings, timed questions, and transcripts after submission.",
  },
  {
    icon: BookOpen,
    title: "Reading",
    description:
      "All official IELTS question types — matching headings, True/False/Not Given, summary completion, and more.",
  },
  {
    icon: PenLine,
    title: "Writing",
    description:
      "Task 1 and Task 2 prompts with an AI examiner scoring Task Response, Coherence, Lexical Resource, and Grammar.",
  },
  {
    icon: Mic,
    title: "Speaking",
    description:
      "A realistic 3-part AI speaking examiner that asks follow-ups and scores fluency, vocabulary, grammar, and pronunciation.",
  },
];

export function FourSkills() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="All four skills"
          title="One platform for the entire test"
          description="Practice each skill in depth, or take a full mock test that mirrors real exam timing and structure."
        />
      </Reveal>
      <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map(({ icon: Icon, title, description }) => (
          <RevealItem
            key={title}
            hover
            className="shadow-hover rounded-xl border border-border bg-card p-6"
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
