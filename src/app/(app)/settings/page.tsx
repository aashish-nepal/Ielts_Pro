import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getReferralSummary } from "@/server/actions/referral";
import { ProfileSettingsForm } from "@/features/settings/components/profile-settings-form";
import { ReferralPanel } from "@/features/settings/components/referral-panel";
import { DangerZone } from "@/features/settings/components/danger-zone";
import { ManageBillingButton } from "@/features/settings/components/manage-billing-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const referral = await getReferralSummary();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground">Manage your profile, plan, and account.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <Badge variant={user.subscription?.plan === "PRO" ? "default" : "secondary"}>
              {user.subscription?.plan === "PRO" ? "Pro" : "Free"} plan
            </Badge>
            {user.subscription?.currentPeriodEnd && (
              <p className="mt-1 text-xs text-muted-foreground">
                Renews {user.subscription.currentPeriodEnd.toLocaleDateString()}
              </p>
            )}
          </div>
          <ManageBillingButton hasStripeCustomer={Boolean(user.subscription?.providerCustomerId)} />
        </CardContent>
      </Card>

      <ProfileSettingsForm
        initialName={user.name ?? ""}
        initialCountry={user.profile?.country ?? ""}
        initialTargetCountry={user.profile?.targetCountry ?? ""}
        initialTargetBand={user.profile?.targetBand ?? 7}
        initialDailyStudyMins={user.profile?.dailyStudyMins ?? 30}
        initialHideFromLeaderboard={user.profile?.hideFromLeaderboard ?? false}
        initialNotifyStudyReminders={user.profile?.notifyStudyReminders ?? true}
        initialNotifyStreakReminders={user.profile?.notifyStreakReminders ?? true}
        initialNotifyProductUpdates={user.profile?.notifyProductUpdates ?? true}
      />

      {referral && <ReferralPanel code={referral.code} totalReferred={referral.totalReferred} />}

      <DangerZone />
    </div>
  );
}
