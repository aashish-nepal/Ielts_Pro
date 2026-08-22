"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { setUserSuspended } from "@/server/actions/admin";

type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isSuspended: boolean;
  createdAt: Date;
  subscription: { plan: string } | null;
};

export function UserTable({ users }: { users: UserRow[] }) {
  const [pending, startTransition] = useTransition();

  function handleToggle(userId: string, suspended: boolean) {
    startTransition(async () => {
      const result = await setUserSuspended(userId, suspended);
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-2.5 font-medium">Name</th>
            <th className="px-4 py-2.5 font-medium">Email</th>
            <th className="px-4 py-2.5 font-medium">Plan</th>
            <th className="px-4 py-2.5 font-medium">Joined</th>
            <th className="px-4 py-2.5 font-medium">Status</th>
            <th className="px-4 py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-border/60 last:border-0">
              <td className="px-4 py-2.5">{u.name ?? "—"}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{u.email}</td>
              <td className="px-4 py-2.5">
                <Badge variant={u.subscription?.plan === "PRO" ? "default" : "secondary"}>
                  {u.subscription?.plan === "PRO" ? "Pro" : "Free"}
                </Badge>
              </td>
              <td className="px-4 py-2.5 text-muted-foreground">
                {u.createdAt.toLocaleDateString()}
              </td>
              <td className="px-4 py-2.5">
                {u.isSuspended ? (
                  <Badge variant="destructive">Suspended</Badge>
                ) : (
                  <Badge variant="outline">Active</Badge>
                )}
              </td>
              <td className="px-4 py-2.5 text-right">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pending || u.role !== "STUDENT"}
                  onClick={() => handleToggle(u.id, !u.isSuspended)}
                >
                  {u.isSuspended ? "Unsuspend" : "Suspend"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
