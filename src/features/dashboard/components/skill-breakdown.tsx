import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const LABELS: Record<string, string> = {
  LISTENING: "Listening",
  READING: "Reading",
  WRITING: "Writing",
  SPEAKING: "Speaking",
};

export function SkillBreakdown({
  scores,
  weakestSkill,
}: {
  scores: Record<string, number | null>;
  weakestSkill: string | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(scores).map(([skill, score]) => (
          <div key={skill}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                {LABELS[skill]}
                {weakestSkill === skill && (
                  <Badge variant="outline" className="text-[10px]">
                    Weakest
                  </Badge>
                )}
              </span>
              <span className="text-muted-foreground">
                {score !== null ? score.toFixed(1) : "Not tested"}
              </span>
            </div>
            <Progress value={score !== null ? (score / 9) * 100 : 0} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
