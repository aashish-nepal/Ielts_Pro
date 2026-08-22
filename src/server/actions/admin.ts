"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import {
  speakingPromptSchema,
  testImportSchema,
  writingPromptSchema,
} from "@/lib/validation/admin-content";
import type { ActionResult } from "./auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
    throw new Error("Forbidden");
  }
  return session.user;
}

export async function setUserSuspended(userId: string, suspended: boolean): Promise<ActionResult> {
  const admin = await requireAdmin();

  await prisma.user.update({ where: { id: userId }, data: { isSuspended: suspended } });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: suspended ? "user.suspend" : "user.unsuspend",
      target: userId,
    },
  });

  revalidatePath("/admin/users");
  return { ok: true };
}

type ContentKind = "test" | "writingPrompt" | "speakingPrompt" | "blogPost";

export async function toggleContentStatus(
  kind: ContentKind,
  id: string,
  status: "DRAFT" | "PUBLISHED",
): Promise<ActionResult> {
  const admin = await requireAdmin();

  switch (kind) {
    case "test":
      await prisma.test.update({ where: { id }, data: { status } });
      break;
    case "writingPrompt":
      await prisma.writingPrompt.update({ where: { id }, data: { status } });
      break;
    case "speakingPrompt":
      await prisma.speakingPrompt.update({ where: { id }, data: { status } });
      break;
    case "blogPost":
      await prisma.blogPost.update({ where: { id }, data: { status, publishedAt: status === "PUBLISHED" ? new Date() : null } });
      break;
  }

  await prisma.auditLog.create({
    data: { userId: admin.id, action: `content.${status.toLowerCase()}`, target: `${kind}:${id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function createWritingPrompt(input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = writingPromptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { imageUrl, ...rest } = parsed.data;

  const prompt = await prisma.writingPrompt.create({
    data: { ...rest, imageUrl: imageUrl || null, status: "DRAFT" },
  });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.create", target: `writingPrompt:${prompt.id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function createSpeakingPrompt(input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = speakingPromptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { cueCardText, ...rest } = parsed.data;

  const prompt = await prisma.speakingPrompt.create({
    data: { ...rest, cueCardText: cueCardText || null, status: "DRAFT" },
  });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.create", target: `speakingPrompt:${prompt.id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function importTest(input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = testImportSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid test JSON",
    };
  }
  const data = parsed.data;

  const existing = await prisma.test.findUnique({ where: { slug: data.slug } });
  if (existing) {
    return { ok: false, error: `A test with slug "${data.slug}" already exists.` };
  }

  try {
    const test = await prisma.$transaction(async (tx) => {
      const createdTest = await tx.test.create({
        data: {
          title: data.title,
          slug: data.slug,
          description: data.description || null,
          module: data.module,
          difficulty: data.difficulty || null,
          durationMins: data.durationMins,
          isDiagnostic: data.isDiagnostic,
          status: "DRAFT",
        },
      });

      for (const section of data.sections) {
        const createdSection = await tx.testSection.create({
          data: {
            testId: createdTest.id,
            skill: section.skill,
            order: section.order,
            title: section.title || null,
            instructions: section.instructions || null,
          },
        });

        const passageIds: string[] = [];
        for (const passage of section.passages) {
          const created = await tx.passage.create({
            data: { testSectionId: createdSection.id, ...passage },
          });
          passageIds.push(created.id);
        }

        const audioIds: string[] = [];
        for (const audio of section.audios) {
          const created = await tx.audio.create({
            data: {
              testSectionId: createdSection.id,
              title: audio.title,
              url: audio.url,
              transcript: audio.transcript || null,
              order: audio.order,
            },
          });
          audioIds.push(created.id);
        }

        for (const question of section.questions) {
          await tx.question.create({
            data: {
              testSectionId: createdSection.id,
              passageId: question.passageIndex !== undefined ? passageIds[question.passageIndex] : null,
              audioId: question.audioIndex !== undefined ? audioIds[question.audioIndex] : null,
              type: question.type,
              prompt: question.prompt,
              order: question.order,
              correctAnswer: question.correctAnswer,
              explanation: question.explanation || null,
              options: {
                create: question.options.map((opt, i) => ({
                  label: opt.label,
                  value: opt.value,
                  order: i + 1,
                })),
              },
            },
          });
        }
      }

      return createdTest;
    });

    await prisma.auditLog.create({
      data: { userId: admin.id, action: "content.create", target: `test:${test.id}` },
    });
  } catch (error) {
    console.error("importTest failed:", error);
    return { ok: false, error: "Could not create the test — check the JSON structure." };
  }

  revalidatePath("/admin/content");
  return { ok: true };
}
