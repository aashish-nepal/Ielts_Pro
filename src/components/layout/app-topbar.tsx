"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { Flame, LogOut, Settings, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: Date | null;
  createdAt: Date;
};

export function AppTopbar({
  userName,
  userImage,
  streak,
  plan,
  notifications,
  unreadCount,
}: {
  userName: string;
  userImage?: string | null;
  streak: number;
  plan: "FREE" | "PRO";
  notifications: NotificationItem[];
  unreadCount: number;
}) {
  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border/60 bg-background px-4 sm:px-6">
      <div className="md:hidden">
        <span className="text-sm font-semibold">Bandora</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {streak > 0 && (
          <Badge variant="outline" className="gap-1.5">
            <Flame className="size-3.5 text-primary" />
            {streak}-day streak
          </Badge>
        )}
        {plan === "FREE" && (
          <Link href="/pricing">
            <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
              Upgrade to Pro
            </Badge>
          </Link>
        )}

        <NotificationBell initialNotifications={notifications} initialUnreadCount={unreadCount} />

        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full">
            <Avatar className="size-8">
              {userImage && <AvatarImage src={userImage} alt={userName} />}
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <UserIcon className="size-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="size-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="size-4" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
