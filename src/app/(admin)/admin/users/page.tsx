import type { Metadata } from "next";
import { getAdminUsers } from "@/server/db/queries/admin";
import { UserTable } from "@/features/admin/components/user-table";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "Admin — Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const users = await getAdminUsers(q ?? "");

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-muted-foreground">{users.length} shown (max 50)</p>
      </div>

      <form>
        <Input name="q" defaultValue={q} placeholder="Search by name or email…" className="max-w-sm" />
      </form>

      <UserTable users={users} />
    </div>
  );
}
