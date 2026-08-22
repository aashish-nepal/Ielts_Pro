import Link from "next/link";
import { differenceInCalendarDays } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function BandSummary({
  currentBand,
  targetBand,
  examDate,
}: {
  currentBand: number | null;
  targetBand: number | null;
  examDate: Date | null;
}) {
  const progressPct =
    currentBand !== null && targetBand
      ? Math.min(100, Math.max(4, (currentBand / targetBand) * 100))
      : 0;

  const daysLeft = examDate ? differenceInCalendarDays(examDate, new Date()) : null;

  return (
    <Card>
      <CardContent className="grid gap-6 sm:grid-cols-3">
        <div>
          <p className="text-sm text-muted-foreground">Current estimated band</p>
          <p className="mt-1 font-mono text-4xl font-semibold tabular-nums">
            {currentBand !== null ? currentBand.toFixed(1) : "—"}
          </p>
          {currentBand === null && (
            <Button size="sm" variant="outline" className="mt-2" asChild>
              <Link href="/mock-tests">Take the diagnostic test</Link>
            </Button>
          )}
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Target band</p>
          <p className="mt-1 font-mono text-4xl font-semibold tabular-nums">
            {targetBand !== null ? targetBand.toFixed(1) : "—"}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Exam countdown</p>
          <p className="mt-1 font-mono text-4xl font-semibold tabular-nums">
            {daysLeft !== null ? Math.max(0, daysLeft) : "—"}
            <span className="ml-1 text-base font-normal text-muted-foreground">
              days
            </span>
          </p>
        </div>

        <div className="sm:col-span-3">
          <Progress value={progressPct} />
        </div>
      </CardContent>
    </Card>
  );
}
