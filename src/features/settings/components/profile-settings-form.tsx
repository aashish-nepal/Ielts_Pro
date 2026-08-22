"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateProfileSettings } from "@/server/actions/settings";
import { bandOptions, dailyStudyOptions } from "@/lib/validation/onboarding";

export function ProfileSettingsForm({
  initialName,
  initialCountry,
  initialTargetCountry,
  initialTargetBand,
  initialDailyStudyMins,
  initialHideFromLeaderboard,
  initialNotifyStudyReminders,
  initialNotifyStreakReminders,
  initialNotifyProductUpdates,
}: {
  initialName: string;
  initialCountry: string;
  initialTargetCountry: string;
  initialTargetBand: number;
  initialDailyStudyMins: number;
  initialHideFromLeaderboard: boolean;
  initialNotifyStudyReminders: boolean;
  initialNotifyStreakReminders: boolean;
  initialNotifyProductUpdates: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [country, setCountry] = useState(initialCountry);
  const [targetCountry, setTargetCountry] = useState(initialTargetCountry);
  const [targetBand, setTargetBand] = useState(initialTargetBand);
  const [dailyStudyMins, setDailyStudyMins] = useState(initialDailyStudyMins);
  const [hideFromLeaderboard, setHideFromLeaderboard] = useState(initialHideFromLeaderboard);
  const [notifyStudyReminders, setNotifyStudyReminders] = useState(initialNotifyStudyReminders);
  const [notifyStreakReminders, setNotifyStreakReminders] = useState(initialNotifyStreakReminders);
  const [notifyProductUpdates, setNotifyProductUpdates] = useState(initialNotifyProductUpdates);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    const result = await updateProfileSettings({
      name,
      country,
      targetCountry,
      targetBand,
      dailyStudyMins,
      hideFromLeaderboard,
      notifyStudyReminders,
      notifyStreakReminders,
      notifyProductUpdates,
    });
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Settings saved.");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country">Country</Label>
            <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="targetCountry">Target study destination</Label>
            <Input
              id="targetCountry"
              value={targetCountry}
              onChange={(e) => setTargetCountry(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Target band</Label>
            <Select value={String(targetBand)} onValueChange={(v) => setTargetBand(Number(v))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {bandOptions.map((b) => (
                  <SelectItem key={b} value={String(b)}>
                    {b.toFixed(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Daily study goal</Label>
            <Select
              value={String(dailyStudyMins)}
              onValueChange={(v) => setDailyStudyMins(Number(v))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dailyStudyOptions.map((o) => (
                  <SelectItem key={o.value} value={String(o.value)}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <p className="text-sm font-medium">Hide from leaderboard</p>
            <p className="text-xs text-muted-foreground">
              Your name won&rsquo;t appear on the global leaderboard.
            </p>
          </div>
          <Switch checked={hideFromLeaderboard} onCheckedChange={setHideFromLeaderboard} />
        </div>

        <div className="space-y-2 rounded-lg border border-border p-3">
          <p className="text-sm font-medium">Notifications</p>
          <div className="flex items-center justify-between py-1">
            <p className="text-sm text-muted-foreground">Study reminders</p>
            <Switch checked={notifyStudyReminders} onCheckedChange={setNotifyStudyReminders} />
          </div>
          <div className="flex items-center justify-between py-1">
            <p className="text-sm text-muted-foreground">Streak milestones</p>
            <Switch checked={notifyStreakReminders} onCheckedChange={setNotifyStreakReminders} />
          </div>
          <div className="flex items-center justify-between py-1">
            <p className="text-sm text-muted-foreground">Product updates</p>
            <Switch checked={notifyProductUpdates} onCheckedChange={setNotifyProductUpdates} />
          </div>
          <p className="pt-1 text-xs text-muted-foreground">
            Test results and subscription notifications are always sent — they&rsquo;re direct
            outcomes of something you did, not a nudge.
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </CardContent>
    </Card>
  );
}
