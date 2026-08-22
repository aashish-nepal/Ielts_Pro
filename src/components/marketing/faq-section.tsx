import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "./section-heading";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/motion/reveal";

const faqs = [
  {
    q: "Is the AI band score the same as my official IELTS score?",
    a: `No. ${siteConfig.name}'s AI scores are estimates generated for preparation purposes to help you understand your level and track improvement. They are not affiliated with or issued by IDP, the British Council, or Cambridge Assessment English.`,
  },
  {
    q: "Is the practice content copied from real IELTS tests?",
    a: "No. All practice questions, passages, audio, and prompts are original content created for this platform, written to match the style and difficulty of the real exam.",
  },
  {
    q: "Can I use this for IELTS General Training?",
    a: "Yes. During onboarding you choose Academic or General Training, and your practice, writing tasks, and study plan adjust accordingly.",
  },
  {
    q: "What happens after my free plan limits run out?",
    a: "You can keep using free features like the band calculator and vocabulary tools. Upgrading to Pro removes the monthly caps on AI writing and speaking evaluations and unlocks full mock tests.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes, you can cancel from your billing settings at any time. You'll keep Pro access until the end of your current billing period.",
  },
];

export function FaqSection() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <Accordion type="single" collapsible className="mt-10">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
