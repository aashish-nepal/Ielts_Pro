import { addDays, startOfDay } from "date-fns";
import type { Skill } from "@prisma/client";
import { prisma } from "@/server/db/client";
import { aiProvider } from "@/services/ai";
import { AIUnavailableError } from "@/services/ai/types";
import { recordAIUsage } from "@/lib/ai-usage";
import { generateDefaultPlan } from "@/lib/study-plan";
import { getProgressAnalytics } from "@/server/db/queries/analytics";
import {
  findNextGrammarLesson,
  findNextSpeakingPrompt,
  findNextTest,
  findNextWritingPrompt,
} from "@/server/db/queries/content-recommendations";

const MIN_UPCOMING_TASKS = 3;
const EXTEND_DAYS = 7;
const CONTENT_MODEL = process.env.AI_CONTENT_MODEL ?? "claude-sonnet-5";

type PlannedTaskLike = { dayOffset: number; skill: Skill; title: string; durationMins: number };

async function resolveTaskContent(
  userId: string,
  module: "ACADEMIC" | "GENERAL_TRAINING" | null,
  skill: Skill,
): Promise<
  Partial<{
    testId: string;
    writingPromptId: string;
    speakingPromptId: string;
    grammarLessonId: string;
  }>
> {
  switch (skill) {
    case "WRITING": {
      const prompt = await findNextWritingPrompt(userId, module ?? undefined);
      return prompt ? { writingPromptId: prompt.id } : {};
    }
    case "SPEAKING": {
      const prompt = await findNextSpeakingPrompt();
      return prompt ? { speakingPromptId: prompt.id } : {};
    }
    case "READING":
    case "LISTENING": {
      const test = await findNextTest(userId, skill, module ?? undefined);
      return test ? { testId: test.id } : {};
    }
    case "GRAMMAR": {
      const lesson = await findNextGrammarLesson(userId);
      return lesson ? { grammarLessonId: lesson.id } : {};
    }
    default:
      return {};
  }
}

/**
 * Extends any active StudyPlan running low on upcoming tasks. Uses the AI
 * planner (personalized on real attempt/band history) once a user has some
 * — otherwise falls back to the same free, deterministic generator used at
 * onboarding, so a brand-new user with nothing to personalize on never
 * costs an AI call for nothing to learn from.
 */
export async function refreshDueStudyPlans(contentAuthorId: string) {
  const now = new Date();
  const plans = await prisma.studyPlan.findMany({
    where: { isActive: true },
    include: {
      tasks: { where: { status: "PENDING", scheduledFor: { gte: now } } },
      user: { include: { profile: true } },
    },
  });

  let aiRefreshed = 0;
  let ruleRefreshed = 0;

  for (const plan of plans) {
    if (plan.tasks.length >= MIN_UPCOMING_TASKS) continue;

    const lastTask = await prisma.studyTask.findFirst({
      where: { studyPlanId: plan.id },
      orderBy: { scheduledFor: "desc" },
    });
    const baseDate = lastTask && lastTask.scheduledFor > now ? lastTask.scheduledFor : now;
    const profile = plan.user.profile;
    const dailyStudyMins = profile?.dailyStudyMins ?? 30;
    const weakestSkill: Skill = profile?.biggestWeakness ?? "WRITING";

    const [attemptCount, submissionCount] = await Promise.all([
      prisma.testAttempt.count({ where: { userId: plan.userId, status: "EVALUATED" } }),
      prisma.writingSubmission.count({ where: { userId: plan.userId } }),
    ]);
    const hasSignal = attemptCount > 0 || submissionCount > 0;

    let plannedTasks: PlannedTaskLike[];

    if (hasSignal) {
      try {
        const analytics = await getProgressAnalytics(plan.userId);
        const recentBands = {
          LISTENING: analytics.skillSeries.LISTENING.slice(-5).map((p) => p.band),
          READING: analytics.skillSeries.READING.slice(-5).map((p) => p.band),
          WRITING: analytics.skillSeries.WRITING.slice(-5).map((p) => p.band),
          SPEAKING: analytics.skillSeries.SPEAKING.slice(-5).map((p) => p.band),
        };
        const { result, inputTokens, outputTokens, model } = await aiProvider.generateStudyPlan({
          targetBand: profile?.targetBand ?? null,
          examDate: profile?.examDate?.toISOString().slice(0, 10) ?? null,
          dailyStudyMins,
          weakestSkill,
          recentBands,
        });
        await recordAIUsage({
          userId: contentAuthorId,
          feature: "STUDY_PLAN",
          model,
          inputTokens,
          outputTokens,
          success: true,
        });
        plannedTasks = result.tasks.map((t) => ({
          dayOffset: t.dayOffset,
          skill: t.skill,
          title: t.focus,
          durationMins: t.durationMins,
        }));
        aiRefreshed++;
      } catch (error) {
        if (!(error instanceof AIUnavailableError)) throw error;
        await recordAIUsage({
          userId: contentAuthorId,
          feature: "STUDY_PLAN",
          model: CONTENT_MODEL,
          inputTokens: 0,
          outputTokens: 0,
          success: false,
        });
        plannedTasks = generateDefaultPlan(dailyStudyMins, weakestSkill, EXTEND_DAYS);
        ruleRefreshed++;
      }
    } else {
      plannedTasks = generateDefaultPlan(dailyStudyMins, weakestSkill, EXTEND_DAYS);
      ruleRefreshed++;
    }

    for (const task of plannedTasks) {
      const contentRef = await resolveTaskContent(
        plan.userId,
        profile?.ieltsModule ?? null,
        task.skill,
      );
      await prisma.studyTask.create({
        data: {
          studyPlanId: plan.id,
          scheduledFor: addDays(startOfDay(baseDate), task.dayOffset + 1),
          skill: task.skill,
          title: task.title,
          durationMins: task.durationMins,
          ...contentRef,
        },
      });
    }
  }

  return { plansChecked: plans.length, aiRefreshed, ruleRefreshed };
}
