"use client";

import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuestionNavigator({
  total,
  currentIndex,
  answered,
  flagged,
  onJump,
}: {
  total: number;
  currentIndex: number;
  answered: boolean[];
  flagged: boolean[];
  onJump: (index: number) => void;
}) {
  return (
    <div className="grid grid-cols-8 gap-2 sm:grid-cols-10">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onJump(i)}
          className={cn(
            "relative flex size-8 items-center justify-center rounded-md border text-xs font-medium",
            i === currentIndex && "border-primary ring-2 ring-primary/30",
            answered[i] && i !== currentIndex && "border-primary/40 bg-primary/10",
            !answered[i] && i !== currentIndex && "border-border text-muted-foreground",
          )}
        >
          {i + 1}
          {flagged[i] && (
            <Flag className="absolute -top-1.5 -right-1.5 size-3 fill-amber-500 text-amber-500" />
          )}
        </button>
      ))}
    </div>
  );
}
