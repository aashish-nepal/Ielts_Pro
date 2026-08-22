"use client";

import Link from "next/link";
import { motion, type Transition } from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { siteConfig } from "@/config/site";

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: EASE },
  };
}

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:pt-24">
      <div>
        <motion.div {...fadeUp(0)}>
          <Badge variant="secondary" className="mb-5">
            AI-powered IELTS preparation
          </Badge>
        </motion.div>
        <motion.h1
          {...fadeUp(0.08)}
          className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
        >
          {siteConfig.tagline}
        </motion.h1>
        <motion.p
          {...fadeUp(0.16)}
          className="mt-5 max-w-lg text-lg text-muted-foreground text-balance"
        >
          Practice Listening, Reading, Writing and Speaking. Get instant AI-estimated
          band scores with real feedback — then follow a study plan built around your
          exact weaknesses.
        </motion.p>

        <motion.div {...fadeUp(0.24)} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <motion.div whileTap={{ scale: 0.97 }} className="inline-block">
            <Button size="lg" asChild>
              <Link href="/register">
                Start Your IELTS Journey
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </motion.div>
          <Button size="lg" variant="outline" asChild>
            <Link href="/ielts-band-calculator">Try the band calculator</Link>
          </Button>
        </motion.div>

        <motion.ul
          {...fadeUp(0.32)}
          className="mt-8 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:gap-6"
        >
          {["Free diagnostic test", "No credit card required", "Cancel anytime"].map(
            (item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" />
                {item}
              </li>
            ),
          )}
        </motion.ul>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
        className="relative"
      >
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-primary/5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Writing Task 2 · AI Examiner
            </p>
            <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
              Estimated band 7.0
            </Badge>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              ["Task Response", 7],
              ["Coherence & Cohesion", 7],
              ["Lexical Resource", 6.5],
              ["Grammar Range", 7],
            ].map(([label, score]) => (
              <div key={label as string} className="rounded-lg border border-border/70 p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{score}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3 rounded-lg bg-muted/60 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Feedback highlight
            </p>
            <p className="text-sm text-foreground/90">
              &ldquo;Your paragraphs lack clear topic sentences. Try opening each body
              paragraph with a single idea that the rest of the paragraph supports.&rdquo;
            </p>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>Band 6.0</span>
              <span>Target: Band 7.5</span>
            </div>
            <Progress value={65} />
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          AI-estimated score for preparation purposes — not an official IELTS result.
        </p>
      </motion.div>
    </section>
  );
}
