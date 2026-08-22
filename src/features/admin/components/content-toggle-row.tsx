"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toggleContentStatus } from "@/server/actions/admin";

export function ContentToggleRow({
  kind,
  id,
  title,
  subtitle,
  status,
}: {
  kind: "test" | "writingPrompt" | "speakingPrompt" | "blogPost";
  id: string;
  title: string;
  subtitle?: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleToggle(checked: boolean) {
    startTransition(async () => {
      const result = await toggleContentStatus(kind, id, checked ? "PUBLISHED" : "DRAFT");
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <Badge variant={status === "PUBLISHED" ? "default" : "secondary"}>{status}</Badge>
        <Switch checked={status === "PUBLISHED"} disabled={pending} onCheckedChange={handleToggle} />
      </div>
    </div>
  );
}
