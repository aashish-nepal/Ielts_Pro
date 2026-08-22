import type { Metadata } from "next";
import { getSpeakingTestPrompts } from "@/server/db/queries/speaking";
import { SpeakingIntro } from "@/features/speaking/components/speaking-intro";

export const metadata: Metadata = { title: "Speaking Practice" };

export default async function SpeakingPracticePage() {
  const { part1, part2, part3 } = await getSpeakingTestPrompts();

  return (
    <SpeakingIntro
      part1={part1 ? { id: part1.id, followUps: part1.followUps } : null}
      part2={part2 ? { id: part2.id, cueCardText: part2.cueCardText } : null}
      part3={part3 ? { id: part3.id, followUps: part3.followUps } : null}
    />
  );
}
