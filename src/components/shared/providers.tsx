"use client";

import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {/* reducedMotion="user" makes every motion.* animation across the
            app defer to the OS-level prefers-reduced-motion setting. */}
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <Toaster richColors position="top-center" />
      </ThemeProvider>
    </SessionProvider>
  );
}
