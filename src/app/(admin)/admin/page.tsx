import type { Metadata } from "next";
import { Users, CreditCard, ListChecks, Sparkles } from "lucide-react";
import { getAdminOverview } from "@/server/db/queries/admin";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin Overview" };

export default async function AdminOverviewPage() {
  const stats = await getAdminOverview();

  const cards = [
    {
      icon: Users,
      label: "Total users",
      value: stats.totalUsers.toLocaleString(),
      hint: `+${stats.newUsersThisMonth} this month`,
    },
    {
      icon: CreditCard,
      label: "Pro subscribers",
      value: stats.proSubscribers.toLocaleString(),
      hint: `$${(stats.revenueThisMonthCents / 100).toFixed(2)} revenue this month`,
    },
    {
      icon: ListChecks,
      label: "Tests completed",
      value: stats.testsCompleted.toLocaleString(),
      hint: "All time",
    },
    {
      icon: Sparkles,
      label: "AI calls this month",
      value: stats.aiUsageThisMonth.toLocaleString(),
      hint: `~$${(stats.aiCostThisMonthCents / 100).toFixed(2)} estimated cost`,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin overview</h1>
        <p className="text-muted-foreground">Platform health at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent>
              <div className="flex items-center gap-2 text-muted-foreground">
                <c.icon className="size-4" />
                <p className="text-xs">{c.label}</p>
              </div>
              <p className="mt-2 text-2xl font-semibold">{c.value}</p>
              <p className="text-xs text-muted-foreground">{c.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
