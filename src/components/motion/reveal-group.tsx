"use client";

import { motion, type Transition } from "motion/react";
import type { ReactNode } from "react";

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/**
 * Pairs with RevealItem to stagger a group of siblings (card grids, step
 * lists, FAQ rows) as the group scrolls into view — one parent-level
 * viewport observer instead of one per child.
 */
export function RevealGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  /** Adds a Motion-driven hover lift instead of relying on CSS :hover —
   * Motion owns the transform after the reveal animation sets an inline
   * style, so a plain CSS `:hover { transform }` rule would otherwise be
   * silently overridden. */
  hover?: boolean;
}) {
  return (
    <motion.div
      variants={item}
      className={className}
      {...(hover
        ? {
            whileHover: { y: -4, transition: { duration: 0.2, ease: EASE } },
            whileTap: { y: -1 },
          }
        : {})}
    >
      {children}
    </motion.div>
  );
}
