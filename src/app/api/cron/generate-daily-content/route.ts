import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import type { IeltsModule } from "@prisma/client";
import { prisma } from "@/server/db/client";
import { aiProvider } from "@/services/ai";
import { AIUnavailableError } from "@/services/ai/types";
import { recordAIUsage } from "@/lib/ai-usage";
import { slugify } from "@/lib/slugify";
import { insertTestFromImport } from "@/server/db/insert-test";
import type { TestImportInput } from "@/lib/validation/admin-content";
import { refreshDueStudyPlans } from "@/server/db/study-plan-refresh";
import { renderChartSvg } from "@/lib/chart-svg";
import { storageProvider } from "@/services/storage";

const CONTENT_MODEL = process.env.AI_CONTENT_MODEL ?? "claude-sonnet-5";

type PipelineOutcome = "created" | "skipped" | "failed";

async function generateAndInsertVocabularyWord(
  authorId: string,
  excludeWords: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeWords;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateVocabularyWord({
        recentWords: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    try {
      await prisma.vocabularyWord.create({ data: { ...generated, status: "DRAFT" } });
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.word];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertVocabularyWord: collided twice, skipping today's word.");
  return "skipped";
}

async function resolveUniqueGrammarSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let suffix = 2;
  while (await prisma.grammarLesson.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${suffix}`;
    suffix++;
  }
  return candidate;
}

async function generateAndInsertGrammarLesson(
  authorId: string,
  excludeTitles: string[],
  excludeCategories: string[],
): Promise<PipelineOutcome> {
  let titles = excludeTitles;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateGrammarLesson({
        recentTitles: titles,
        recentCategories: excludeCategories,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    const slug = await resolveUniqueGrammarSlug(generated.title);

    try {
      await prisma.grammarLesson.create({ data: { ...generated, slug, status: "DRAFT" } });
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        titles = [...titles, generated.title];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertGrammarLesson: collided twice, skipping today's lesson.");
  return "skipped";
}

async function generateAndInsertWritingPrompt(
  authorId: string,
  module: "ACADEMIC" | "GENERAL_TRAINING",
  type: "ACADEMIC_TASK_2" | "GENERAL_TASK_1" | "GENERAL_TASK_2",
  excludeTitles: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeTitles;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateWritingPrompt({
        module,
        type,
        recentTitles: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    try {
      await prisma.writingPrompt.create({
        data: { ...generated, module, type, status: "DRAFT" },
      });
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.title];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertWritingPrompt: collided twice, skipping.");
  return "skipped";
}

async function generateAndInsertAcademicTask1(
  authorId: string,
  excludeTitles: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeTitles;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateAcademicTask1({
        recentTitles: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    try {
      const svg = renderChartSvg({
        chartType: generated.chartType,
        title: generated.chartTitle,
        unit: generated.unit,
        categories: generated.categories,
        series: generated.series,
      });
      const imageUrl = await storageProvider.upload({
        buffer: Buffer.from(svg, "utf-8"),
        filename: `${slugify(generated.chartTitle)}.svg`,
        contentType: "image/svg+xml",
        folder: "charts",
      });

      await prisma.writingPrompt.create({
        data: {
          module: "ACADEMIC",
          type: "ACADEMIC_TASK_1",
          title: generated.chartTitle,
          prompt: generated.prompt,
          minWords: generated.minWords,
          imageUrl,
          status: "DRAFT",
        },
      });
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.chartTitle];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertAcademicTask1: collided twice, skipping.");
  return "skipped";
}

async function generateAndInsertSpeakingPrompt(
  authorId: string,
  part: "PART_1" | "PART_2" | "PART_3",
  excludeTopics: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeTopics;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateSpeakingPrompt({
        part,
        recentTopics: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    try {
      await prisma.speakingPrompt.create({
        data: {
          part,
          topic: generated.topic,
          cueCardText: generated.cueCardText || null,
          followUps: generated.followUps,
          status: "DRAFT",
        },
      });
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.topic];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertSpeakingPrompt: collided twice, skipping.");
  return "skipped";
}

async function resolveUniqueTestSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let suffix = 2;
  while (await prisma.test.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${suffix}`;
    suffix++;
  }
  return candidate;
}

async function generateAndInsertReadingTest(
  authorId: string,
  module: IeltsModule,
  excludeTitles: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeTitles;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateReadingTest({
        module,
        recentTitles: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    const slug = await resolveUniqueTestSlug(generated.testTitle);
    const data: Omit<TestImportInput, "slug"> = {
      title: generated.testTitle,
      description: generated.testDescription,
      module,
      durationMins: generated.durationMins,
      isDiagnostic: false,
      sections: [
        {
          skill: "READING",
          order: 1,
          instructions: generated.sectionInstructions,
          passages: [{ title: generated.passageTitle, body: generated.passageBody, order: 1 }],
          audios: [],
          questions: generated.questions.map((q) => ({
            type: q.type,
            order: q.order,
            prompt: q.prompt,
            passageIndex: 0,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          })),
        },
      ],
    };

    try {
      await insertTestFromImport(slug, data);
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.testTitle];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertReadingTest: collided twice, skipping.");
  return "skipped";
}

async function generateAndInsertListeningTest(
  authorId: string,
  excludeTitles: string[],
): Promise<PipelineOutcome> {
  let exclude = excludeTitles;

  for (let attempt = 0; attempt < 2; attempt++) {
    let generated;
    try {
      const { result, inputTokens, outputTokens, model } = await aiProvider.generateListeningTest({
        recentTitles: exclude,
      });
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model,
        inputTokens,
        outputTokens,
        success: true,
      });
      generated = result;
    } catch (error) {
      if (!(error instanceof AIUnavailableError)) throw error;
      await recordAIUsage({
        userId: authorId,
        feature: "CONTENT_GENERATION",
        model: CONTENT_MODEL,
        inputTokens: 0,
        outputTokens: 0,
        success: false,
      });
      return "failed";
    }

    const slug = await resolveUniqueTestSlug(generated.testTitle);
    const data: Omit<TestImportInput, "slug"> = {
      title: generated.testTitle,
      description: generated.testDescription,
      durationMins: generated.durationMins,
      isDiagnostic: false,
      sections: [
        {
          skill: "LISTENING",
          order: 1,
          instructions: generated.sectionInstructions,
          passages: [],
          // No audio file exists yet — url stays "" as a sentinel until an
          // admin uploads one via /admin/content/test-audio/[testId];
          // publishing is blocked until every audio row has a real URL.
          audios: [{ title: generated.audioTitle, url: "", transcript: generated.transcript, order: 1 }],
          questions: generated.questions.map((q) => ({
            type: q.type,
            order: q.order,
            prompt: q.prompt,
            audioIndex: 0,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          })),
        },
      ],
    };

    try {
      await insertTestFromImport(slug, data);
      return "created";
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        exclude = [...exclude, generated.testTitle];
        continue;
      }
      throw error;
    }
  }

  console.error("generateAndInsertListeningTest: collided twice, skipping.");
  return "skipped";
}

const SPEAKING_PARTS = ["PART_1", "PART_2", "PART_3"] as const;

// Pipelines run sequentially (see below) to stay under free-tier rate
// limits, so this can take a while — give it real headroom. Vercel clamps
// this to whatever the plan actually allows.
export const maxDuration = 300;

/**
 * Intended to be hit once a day by a scheduler (Vercel Cron — see
 * vercel.json). Not triggered by anything locally; call it manually or wait
 * for the platform's cron to fire in production. Generates one day's worth
 * of DRAFT content across every skill (vocabulary, grammar, all four
 * writing task types — Academic Task 1 comes with a real generated chart,
 * see generateAndInsertAcademicTask1 — reading for both modules, listening,
 * and a rotating speaking part), plus extends any study plan running low on
 * upcoming tasks. Nothing here auto-publishes — that's a manual step in
 * /admin/content (and /admin/content/test-audio/[testId] for listening).
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentAuthor = await prisma.user.upsert({
      where: { email: "team@bandora.app" },
      create: {
        email: "team@bandora.app",
        name: "Bandora Team",
        role: "ADMIN",
        emailVerified: new Date(),
      },
      update: {},
    });

    const [recentWords, recentLessons, recentWritingPrompts, recentSpeakingPrompts, recentTests] =
      await Promise.all([
        prisma.vocabularyWord.findMany({
          select: { word: true },
          orderBy: { createdAt: "desc" },
          take: 300,
        }),
        prisma.grammarLesson.findMany({
          select: { title: true, category: true },
          orderBy: { createdAt: "desc" },
          take: 300,
        }),
        prisma.writingPrompt.findMany({
          select: { title: true },
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
        prisma.speakingPrompt.findMany({
          select: { topic: true },
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
        prisma.test.findMany({ select: { title: true }, orderBy: { createdAt: "desc" }, take: 100 }),
      ]);

    const dayIndex = Math.floor(Date.now() / 86_400_000);
    const speakingPart = SPEAKING_PARTS[dayIndex % SPEAKING_PARTS.length];

    const recentWordList = recentWords.map((w) => w.word);
    const recentLessonTitles = recentLessons.map((l) => l.title);
    const recentLessonCategories = recentLessons.map((l) => l.category);
    const recentWritingTitles = recentWritingPrompts.map((p) => p.title);
    const recentSpeakingTopics = recentSpeakingPrompts.map((p) => p.topic);
    const recentTestTitles = recentTests.map((t) => t.title);

    // Run one at a time rather than in parallel: free-tier providers (e.g.
    // Gemini) cap at a handful of requests/minute, and a burst of 8
    // simultaneous calls blows straight through that. This is a background
    // job with nobody waiting in real time, so trading speed for reliably
    // staying under the rate limit is the right call. Each pipeline already
    // catches its own AIUnavailableError and returns "failed" rather than
    // throwing — this loop only needs to guard against a genuinely
    // unexpected error from one pipeline blocking the rest.
    const pipelines: Array<[string, () => Promise<PipelineOutcome>]> = [
      ["vocabularyWord", () => generateAndInsertVocabularyWord(contentAuthor.id, recentWordList)],
      [
        "grammarLesson",
        () => generateAndInsertGrammarLesson(contentAuthor.id, recentLessonTitles, recentLessonCategories),
      ],
      [
        "writingPromptAcademicTask1",
        () => generateAndInsertAcademicTask1(contentAuthor.id, recentWritingTitles),
      ],
      [
        "writingPromptAcademicTask2",
        () =>
          generateAndInsertWritingPrompt(
            contentAuthor.id,
            "ACADEMIC",
            "ACADEMIC_TASK_2",
            recentWritingTitles,
          ),
      ],
      [
        "writingPromptGeneralTask1",
        () =>
          generateAndInsertWritingPrompt(
            contentAuthor.id,
            "GENERAL_TRAINING",
            "GENERAL_TASK_1",
            recentWritingTitles,
          ),
      ],
      [
        "writingPromptGeneralTask2",
        () =>
          generateAndInsertWritingPrompt(
            contentAuthor.id,
            "GENERAL_TRAINING",
            "GENERAL_TASK_2",
            recentWritingTitles,
          ),
      ],
      [
        "speakingPrompt",
        () => generateAndInsertSpeakingPrompt(contentAuthor.id, speakingPart, recentSpeakingTopics),
      ],
      [
        "readingTestAcademic",
        () => generateAndInsertReadingTest(contentAuthor.id, "ACADEMIC", recentTestTitles),
      ],
      [
        "readingTestGeneral",
        () => generateAndInsertReadingTest(contentAuthor.id, "GENERAL_TRAINING", recentTestTitles),
      ],
      ["listeningTest", () => generateAndInsertListeningTest(contentAuthor.id, recentTestTitles)],
    ];

    const results: Record<string, PipelineOutcome> = {};
    for (const [key, run] of pipelines) {
      try {
        results[key] = await run();
      } catch (error) {
        console.error(`${key} pipeline threw unexpectedly:`, error);
        results[key] = "failed";
      }
    }

    const studyPlans = await refreshDueStudyPlans(contentAuthor.id).catch((error) => {
      console.error("refreshDueStudyPlans threw unexpectedly:", error);
      return { plansChecked: 0, aiRefreshed: 0, ruleRefreshed: 0 };
    });

    return NextResponse.json({ ...results, studyPlans });
  } catch (error) {
    console.error("generate-daily-content cron failed:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
