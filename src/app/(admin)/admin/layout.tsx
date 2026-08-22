import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Users, FileText, ShieldCheck } from "lucide-react";
import { requireUser } from "@/server/db/queries/current-user";
import { Logo } from "@/components/shared/logo";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/content", label: "Content", icon: FileText },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-full">
      <aside className="hidden w-60 shrink-0 border-r border-border/60 bg-sidebar px-3 py-5 md:flex md:flex-col">
        <div className="px-2">
          <Logo />
          <span className="mt-1 flex items-center gap-1 px-0 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Admin
          </span>
        </div>
        <nav className="mt-8 flex flex-col gap-0.5">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto px-3">
          <Link href="/dashboard" className="text-xs text-muted-foreground hover:text-foreground">
            ← Back to app
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
