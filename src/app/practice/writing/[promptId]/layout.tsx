import { requireOnboardedUser } from "@/server/db/queries/current-user";

export default async function WritingEditorLayout({ children }: { children: React.ReactNode }) {
  await requireOnboardedUser();
  return <div className="min-h-full">{children}</div>;
}
