"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { retryWritingEvaluation } from "@/server/actions/writing";

export function RetryEvaluationButton({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleRetry() {
    startTransition(async () => {
      const result = await retryWritingEvaluation(submissionId);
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
