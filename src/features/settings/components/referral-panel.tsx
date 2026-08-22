"use client";

import { useState } from "react";
import { Copy, Gift } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";

export function ReferralPanel({
  code,
  totalReferred,
}: {
  code: string;
  totalReferred: number;
}) {
  const [copied, setCopied] = useState(false);
  const link = `${siteConfig.url}/register?ref=${code}`;

  async function handleCopy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Referral link copied.");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="size-4 text-primary" /> Invite a friend
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Share your link — you and your friend both earn bonus XP when they sign up.
        </p>
        <div className="flex gap-2">
          <Input readOnly value={link} className="text-sm" />
          <Button variant="outline" onClick={handleCopy}>
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{totalReferred}</span> friend
          {totalReferred === 1 ? "" : "s"} joined so far.
        </p>
      </CardContent>
    </Card>
  );
}
