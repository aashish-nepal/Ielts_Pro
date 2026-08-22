"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Headphones,
  BookOpen,
  PenLine,
  Mic,
  ListChecks,
  BookMarked,
  SpellCheck2,
  CalendarCheck,
  TrendingUp,
  Sparkles,
  Trophy,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";

const navSections = [
  {
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Practice",
    items: [
      { href: "/practice/listening", label: "Listening", icon: Headphones },
      { href: "/practice/reading", label: "Reading", icon: BookOpen },
      { href: "/practice/writing", label: "Writing", icon: PenLine },
      { href: "/practice/speaking", label: "Speaking", icon: Mic },
      { href: "/mock-tests", label: "Mock Tests", icon: ListChecks },
    ],
  },
  {
    title: "Learn",
    items: [
      { href: "/vocabulary", label: "Vocabulary", icon: BookMarked },
      { href: "/grammar", label: "Grammar", icon: SpellCheck2 },
      { href: "/coach", label: "AI Coach", icon: Sparkles },
    ],
  },
  {
    title: "Progress",
    items: [
      { href: "/study-plan", label: "Study Plan", icon: CalendarCheck },
      { href: "/progress", label: "Analytics", icon: TrendingUp },
      { href: "/achievements", label: "Achievements", icon: Trophy },
    ],
  },
  {
    items: [{ href: "/settings", label: "Settings", icon: Settings }],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-sidebar px-3 py-5 md:flex md:flex-col">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-5 overflow-y-auto">
        {navSections.map((section, i) => (
          <div key={i}>
            {section.title && (
              <p className="px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {section.title}
              </p>
            )}
            <div className={cn("flex flex-col gap-0.5", section.title && "mt-2")}>
              {section.items.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
