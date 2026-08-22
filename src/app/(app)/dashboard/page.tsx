import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getDashboardData } from "@/server/db/queries/dashboard";
import { BandSummary } from "@/features/dashboard/components/band-summary";
import { SkillBreakdown } from "@/features/dashboard/components/skill-breakdown";
import { StatsRow } from "@/features/dashboard/components/stats-row";
import { TodaysPlan } from "@/features/dashboard/components/todays-plan";
import { RecentTests } from "@/features/dashboard/components/recent-tests";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireOnboardedUser();
  const data = await getDashboardData(user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome back{user.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-muted-foreground">Here&rsquo;s where your prep stands today.</p>
      </div>

      <BandSummary
        currentBand={data.currentBand}
        targetBand={data.targetBand}
        examDate={data.examDate}
      />

      <StatsRow
        streak={data.streak}
        xp={data.xp}
        weeklyStudyMinutes={data.weeklyStudyMinutes}
        dailyGoalMinutes={data.dailyGoalMinutes}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SkillBreakdown scores={data.skillScores} weakestSkill={data.weakestSkill} />
        <TodaysPlan tasks={data.todaysTasks} />
      </div>

      <RecentTests attempts={data.recentAttempts} />
    </div>
  );
}
