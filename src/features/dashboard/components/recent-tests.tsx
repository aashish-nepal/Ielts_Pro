import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Attempt = {
  id: string;
  estimatedBand: number | null;
  submittedAt: Date | null;
  test: { title: string; slug: string };
};

export function RecentTests({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent tests</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No tests completed yet.</p>
          <p className="text-sm text-muted-foreground">Your first test is waiting for you.</p>
          <Button className="mt-3" asChild>
            <Link href="/mock-tests">Start Practice</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent tests</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {attempts.map((attempt) => (
          <div
            key={attempt.id}
            className="flex items-center justify-between rounded-lg border border-border p-3"
          >
            <div>
              <p className="text-sm font-medium">{attempt.test.title}</p>
              <p className="text-xs text-muted-foreground">
                {attempt.submittedAt?.toLocaleDateString() ?? "—"}
              </p>
            </div>
            <p className="text-lg font-semibold">
              {attempt.estimatedBand?.toFixed(1) ?? "—"}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
