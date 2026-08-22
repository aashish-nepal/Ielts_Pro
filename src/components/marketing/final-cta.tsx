"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <Reveal className="rounded-2xl bg-primary px-8 py-14 text-center text-primary-foreground sm:px-16">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Start Your IELTS Journey
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">
          Take a free diagnostic test today and get your first AI-estimated band score
          in minutes.
        </p>
        <motion.div whileTap={{ scale: 0.97 }} className="mt-7 inline-block">
          <Button size="lg" variant="secondary" asChild>
            <Link href="/register">
              Get started free
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </motion.div>
      </Reveal>
    </section>
  );
}
