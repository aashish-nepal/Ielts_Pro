import { Flame, Zap, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StatsRow({
  streak,
  xp,
  weeklyStudyMinutes,
  dailyGoalMinutes,
}: {
  streak: number;
  xp: number;
  weeklyStudyMinutes: number;
  dailyGoalMinutes: number;
}) {
  const stats = [
    { icon: Flame, label: "Current streak", value: `${streak} day${streak === 1 ? "" : "s"}` },
    { icon: Zap, label: "XP earned", value: xp.toLocaleString() },
    {
      icon: Clock,
      label: "This week",
      value: `${weeklyStudyMinutes} min`,
      hint: `Daily goal: ${dailyGoalMinutes} min`,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ icon: Icon, label, value, hint }) => (
        <Card key={label}>
          <CardContent className="flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-mono text-lg font-semibold tabular-nums">{value}</p>
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
