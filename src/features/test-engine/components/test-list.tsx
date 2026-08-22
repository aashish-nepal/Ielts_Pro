import Link from "next/link";
import { Clock, ListChecks } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type TestSummary = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  durationMins: number | null;
  isDiagnostic: boolean;
};

export function TestList({
  tests,
  skillPath,
  skillLabel,
}: {
  tests: TestSummary[];
  skillPath: "reading" | "listening";
  skillLabel: string;
}) {
  if (tests.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="text-sm text-muted-foreground">
            No {skillLabel.toLowerCase()} tests are published yet. Check back soon.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {tests.map((test) => (
        <Card key={test.id} className="card-hover">
          <CardContent className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold">{test.title}</h3>
              {test.isDiagnostic && <Badge variant="secondary">Diagnostic</Badge>}
            </div>
            {test.description && (
              <p className="mt-1.5 text-sm text-muted-foreground">{test.description}</p>
            )}
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              {test.durationMins && (
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" /> {test.durationMins} min
                </span>
              )}
              <span className="flex items-center gap-1">
                <ListChecks className="size-3.5" /> {skillLabel}
              </span>
            </div>
            <Button className="mt-4 w-full" asChild>
              <Link href={`/practice/${skillPath}/${test.slug}`}>Start test</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
