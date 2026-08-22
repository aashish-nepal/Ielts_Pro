import type { Skill } from "@prisma/client";

export type PlannedTask = {
  dayOffset: number; // days from plan start
  skill: Skill;
  title: string;
  durationMins: number;
};

const SKILL_TASKS: Record<Skill, string[]> = {
  LISTENING: ["Listening practice — Section 1 & 2", "Listening practice — Section 3 & 4"],
  READING: ["Reading — Matching Headings practice", "Reading — True/False/Not Given practice"],
  WRITING: ["Writing Task 2 practice", "Writing Task 1 practice"],
  SPEAKING: ["Speaking Part 1 & 2 practice", "Speaking Part 3 practice"],
  VOCABULARY: ["Vocabulary review session", "New word list — Band 7 vocabulary"],
  GRAMMAR: ["Grammar — targeted lesson", "Grammar — error correction practice"],
};

/**
 * Deterministic rule-based plan used to seed a brand-new user's first two
 * weeks. Weights daily minutes toward the stated weakest skill while still
 * rotating through the others so no skill goes untouched. A future
 * AI-generated plan (AIProvider.generateStudyPlan) can replace this once a
 * user has attempt history to learn from.
 */
export function generateDefaultPlan(
  dailyStudyMins: number,
  weakestSkill: Skill,
  days = 14,
): PlannedTask[] {
  const rotation: Skill[] = [
    weakestSkill,
    ...(Object.keys(SKILL_TASKS) as Skill[]).filter((s) => s !== weakestSkill),
  ];

  const tasks: PlannedTask[] = [];
  const taskIndex: Record<Skill, number> = Object.fromEntries(
    (Object.keys(SKILL_TASKS) as Skill[]).map((s) => [s, 0]),
  ) as Record<Skill, number>;

  for (let day = 0; day < days; day++) {
    // Weakest skill every day; a rotating second skill fills remaining time.
    const secondarySkill = rotation[(day % (rotation.length - 1)) + 1];
    const primaryMins = Math.ceil(dailyStudyMins * 0.6);
    const secondaryMins = dailyStudyMins - primaryMins;

    const primaryTitles = SKILL_TASKS[weakestSkill];
    const primaryTitle = primaryTitles[taskIndex[weakestSkill] % primaryTitles.length];
    taskIndex[weakestSkill]++;
    tasks.push({
      dayOffset: day,
      skill: weakestSkill,
      title: primaryTitle,
      durationMins: primaryMins,
    });

    if (secondaryMins > 0) {
      const secondaryTitles = SKILL_TASKS[secondarySkill];
      const secondaryTitle =
        secondaryTitles[taskIndex[secondarySkill] % secondaryTitles.length];
      taskIndex[secondarySkill]++;
      tasks.push({
        dayOffset: day,
        skill: secondarySkill,
        title: secondaryTitle,
        durationMins: secondaryMins,
      });
    }
  }

  return tasks;
}
