import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getActiveStudyPlan } from "@/server/db/queries/study-plan";
import { StudyPlanView } from "@/features/study-plan/components/study-plan-view";

export const metadata: Metadata = { title: "Study Plan" };

export default async function StudyPlanPage() {
  const user = await requireOnboardedUser();
  const plan = await getActiveStudyPlan(user.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Study plan</h1>
        <p className="text-muted-foreground">
          Your personalized plan based on your exam date, target band, and weakest skill.
        </p>
      </div>
      <StudyPlanView tasks={plan?.tasks ?? []} />
    </div>
  );
}
