"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteUser, setUserSuspended } from "@/server/actions/admin";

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
  const [deleting, startDeleteTransition] = useTransition();

  function handleToggle(userId: string, suspended: boolean) {
    startTransition(async () => {
      const result = await setUserSuspended(userId, suspended);
      if (!result.ok) toast.error(result.error);
    });
  }

  function handleDelete(userId: string) {
    startDeleteTransition(async () => {
      const result = await deleteUser(userId);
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
              <td className="px-4 py-2.5">
                <div className="flex justify-end gap-2">
                  {u.isSuspended ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending || u.role !== "STUDENT"}
                      onClick={() => handleToggle(u.id, false)}
                    >
                      Unsuspend
                    </Button>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="outline" disabled={pending || u.role !== "STUDENT"}>
                          Suspend
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Suspend {u.name ?? u.email}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This immediately blocks {u.email} from signing in. You can unsuspend
                            the account at any time.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleToggle(u.id, true)}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            Suspend
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={deleting || u.role !== "STUDENT"}
                        className="text-destructive hover:text-destructive"
                      >
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete {u.name ?? u.email}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This permanently disables {u.email}&rsquo;s sign-in and anonymizes their
                          account. Their history is retained per our privacy policy but this
                          cannot be undone from this screen.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(u.id)}
                          className="bg-destructive text-white hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
