"use client";

import { motion, type Transition } from "motion/react";
import type { ReactNode } from "react";

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

/**
 * Fades and slides content in once as it scrolls into view. Kept to a small,
 * consistent set of props on purpose — this is a restrained "subtle motion"
 * primitive, not a general animation toolkit, per the brand's "avoid
 * unnecessary animation" direction.
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  duration = 0.5,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
