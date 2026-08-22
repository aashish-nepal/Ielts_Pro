import type { Metadata } from "next";
import { Trophy, Lock } from "lucide-react";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getGlobalLeaderboard, getUserAchievements } from "@/server/db/queries/gamification";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const user = await requireOnboardedUser();
  const [achievements, leaderboard] = await Promise.all([
    getUserAchievements(user.id),
    getGlobalLeaderboard(),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Achievements</h1>
        <p className="text-muted-foreground">Earned through consistent practice, not luck.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {achievements.map((a) => (
          <Card key={a.id} className={cn(!a.earnedAt && "opacity-50")}>
            <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
              <span className="text-3xl">{a.earnedAt ? a.icon : <Lock className="size-6 text-muted-foreground" />}</span>
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-muted-foreground">{a.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="size-4 text-primary" /> Global leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {leaderboard.length === 0 && (
            <p className="text-sm text-muted-foreground">No ranked students yet.</p>
          )}
          {leaderboard.map((entry) => (
            <div
              key={entry.userId}
              className={cn(
                "flex items-center justify-between rounded-md px-3 py-2 text-sm",
                entry.userId === user.id && "bg-primary/10 font-medium",
              )}
            >
              <span className="flex items-center gap-3">
                <span className="w-6 text-muted-foreground">{entry.rank}</span>
                {entry.name}
              </span>
              <span>{entry.xp.toLocaleString()} XP</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
