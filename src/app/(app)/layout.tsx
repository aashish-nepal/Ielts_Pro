import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { AppMobileNav } from "@/components/layout/app-mobile-nav";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getRecentNotifications } from "@/server/db/queries/notifications";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOnboardedUser();
  const { notifications, unreadCount } = await getRecentNotifications(user.id);

  return (
    <div className="flex min-h-full">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <AppTopbar
          userName={user.name ?? user.email}
          userImage={user.image}
          streak={user.streak?.currentStreak ?? 0}
          plan={user.subscription?.plan ?? "FREE"}
          notifications={notifications}
          unreadCount={unreadCount}
        />
        <main className="flex-1 pb-16 md:pb-0">{children}</main>
      </div>
      <AppMobileNav />
    </div>
  );
}
