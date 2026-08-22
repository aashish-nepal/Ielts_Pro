import type { Metadata } from "next";
import { TrendingUp } from "lucide-react";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getProgressAnalytics } from "@/server/db/queries/analytics";
import { SkillTrendCard } from "@/features/progress/components/skill-trend-card";
import { WeeklyStudyChart } from "@/features/progress/components/weekly-study-chart";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Progress" };

const SKILLS: { key: keyof Awaited<ReturnType<typeof getProgressAnalytics>>["skillSeries"]; label: string; colorVar: string }[] = [
  { key: "LISTENING", label: "Listening", colorVar: "var(--chart-1)" },
  { key: "READING", label: "Reading", colorVar: "var(--chart-2)" },
  { key: "WRITING", label: "Writing", colorVar: "var(--chart-3)" },
  { key: "SPEAKING", label: "Speaking", colorVar: "var(--chart-4)" },
];

export default async function ProgressPage() {
  const user = await requireOnboardedUser();
  const { skillSeries, weeklyMinutes, totalDataPoints } = await getProgressAnalytics(user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Progress</h1>
        <p className="text-muted-foreground">Your estimated band trend across all four skills.</p>
      </div>

      {totalDataPoints === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <TrendingUp className="size-10 text-muted-foreground" />
            <p className="font-medium">No results yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Complete a reading, listening, writing, or speaking attempt to start seeing your
              trend here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {SKILLS.map((s) => (
            <SkillTrendCard
              key={s.key}
              label={s.label}
              color={s.colorVar}
              points={skillSeries[s.key]}
            />
          ))}
        </div>
      )}

      <WeeklyStudyChart data={weeklyMinutes} />
    </div>
  );
}
