"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { retrySpeakingEvaluation } from "@/server/actions/speaking";

export function RetrySpeakingButton({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleRetry() {
    startTransition(async () => {
      const result = await retrySpeakingEvaluation(sessionId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button onClick={handleRetry} disabled={pending}>
      {pending ? "Retrying…" : "Retry evaluation"}
    </Button>
  );
}
