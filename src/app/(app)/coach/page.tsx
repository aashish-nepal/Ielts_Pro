import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { CoachChat } from "@/features/coach/components/coach-chat";

export const metadata: Metadata = { title: "AI Coach" };

export default async function CoachPage() {
  await requireOnboardedUser();

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6">
      <CoachChat />
    </div>
  );
}
