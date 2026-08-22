import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function SeoContentPage({
  eyebrow,
  title,
  description,
  ctaHref = "/register",
  ctaLabel = "Start Your IELTS Journey",
  highlights,
  sections,
  faqs,
  relatedLinks,
}: {
  eyebrow: string;
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
  highlights?: string[];
  sections: { heading: string; body: React.ReactNode }[];
  faqs?: { q: string; a: string }[];
  relatedLinks?: { href: string; label: string }[];
}) {
  return (
    <div>
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-10 text-center sm:px-6">
        <Badge variant="secondary" className="mb-4">
          {eyebrow}
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground text-balance">
          {description}
        </p>
        <div className="mt-8 flex justify-center">
          <Button size="lg" asChild>
            <Link href={ctaHref}>
              {ctaLabel}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        {highlights && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-1.5">
                <Check className="size-4 text-primary" /> {h}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
        {sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-2xl font-semibold tracking-tight">{s.heading}</h2>
            <div className="prose prose-neutral dark:prose-invert mt-3 max-w-none">{s.body}</div>
          </div>
        ))}
      </section>

      {faqs && faqs.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
          <Accordion type="single" collapsible className="mt-4">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {relatedLinks && relatedLinks.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
          <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Related
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedLinks.map((link) => (
              <Button key={link.href} variant="outline" size="sm" asChild>
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-8 py-12 text-center text-primary-foreground">
          <h2 className="text-2xl font-semibold sm:text-3xl">{ctaLabel}</h2>
          <p className="mx-auto mt-2 max-w-md text-primary-foreground/80">
            Free diagnostic test, no credit card required.
          </p>
          <Button size="lg" variant="secondary" className="mt-6" asChild>
            <Link href={ctaHref}>
              Get started free <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
