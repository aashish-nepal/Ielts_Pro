"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import {
  speakingPromptSchema,
  testImportSchema,
  writingPromptSchema,
} from "@/lib/validation/admin-content";
import { insertTestFromImport, updateTestFromImport } from "@/server/db/insert-test";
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

export async function deleteUser(userId: string): Promise<ActionResult> {
  const admin = await requireAdmin();

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.deletedAt) {
    return { ok: false, error: "User not found." };
  }
  if (target.role !== "STUDENT") {
    return { ok: false, error: "Only student accounts can be deleted from here." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { deletedAt: new Date(), email: `deleted-${userId}@bandora.invalid` },
  });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "user.delete", target: userId },
  });

  revalidatePath("/admin/users");
  return { ok: true };
}

type ContentKind =
  | "test"
  | "writingPrompt"
  | "speakingPrompt"
  | "blogPost"
  | "vocabularyWord"
  | "grammarLesson";

export async function toggleContentStatus(
  kind: ContentKind,
  id: string,
  status: "DRAFT" | "PUBLISHED",
): Promise<ActionResult> {
  const admin = await requireAdmin();

  switch (kind) {
    case "test": {
      if (status === "PUBLISHED") {
        const missingAudio = await prisma.audio.count({
          where: { testSection: { testId: id }, url: "" },
        });
        if (missingAudio > 0) {
          return {
            ok: false,
            error: "This test has audio that hasn't been uploaded yet — attach it before publishing.",
          };
        }
      }
      await prisma.test.update({ where: { id }, data: { status } });
      break;
    }
    case "writingPrompt":
      await prisma.writingPrompt.update({ where: { id }, data: { status } });
      break;
    case "speakingPrompt":
      await prisma.speakingPrompt.update({ where: { id }, data: { status } });
      break;
    case "blogPost":
      await prisma.blogPost.update({ where: { id }, data: { status, publishedAt: status === "PUBLISHED" ? new Date() : null } });
      break;
    case "vocabularyWord":
      await prisma.vocabularyWord.update({ where: { id }, data: { status } });
      break;
    case "grammarLesson":
      await prisma.grammarLesson.update({ where: { id }, data: { status } });
      break;
  }

  await prisma.auditLog.create({
    data: { userId: admin.id, action: `content.${status.toLowerCase()}`, target: `${kind}:${id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function deleteContent(kind: ContentKind, id: string): Promise<ActionResult> {
  const admin = await requireAdmin();

  switch (kind) {
    case "writingPrompt": {
      const submissions = await prisma.writingSubmission.count({ where: { promptId: id } });
      if (submissions > 0) {
        return {
          ok: false,
          error: "This prompt has student submissions and can't be deleted — unpublish it instead.",
        };
      }
      await prisma.writingPrompt.delete({ where: { id } });
      break;
    }
    case "test": {
      const attempts = await prisma.testAttempt.count({ where: { testId: id } });
      if (attempts > 0) {
        return {
          ok: false,
          error: "This test has student attempts and can't be deleted — unpublish it instead.",
        };
      }
      await prisma.test.delete({ where: { id } });
      break;
    }
    case "speakingPrompt":
      await prisma.speakingPrompt.delete({ where: { id } });
      break;
    case "blogPost":
      await prisma.blogPost.delete({ where: { id } });
      break;
    case "vocabularyWord": {
      const progress = await prisma.vocabularyProgress.count({ where: { wordId: id } });
      if (progress > 0) {
        return {
          ok: false,
          error: "This word has student progress recorded and can't be deleted — unpublish it instead.",
        };
      }
      await prisma.vocabularyWord.delete({ where: { id } });
      break;
    }
    case "grammarLesson":
      await prisma.grammarLesson.delete({ where: { id } });
      break;
  }

  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.delete", target: `${kind}:${id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function updateWritingPrompt(id: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = writingPromptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { imageUrl, ...rest } = parsed.data;

  await prisma.writingPrompt.update({
    where: { id },
    data: { ...rest, imageUrl: imageUrl || null },
  });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.update", target: `writingPrompt:${id}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function updateSpeakingPrompt(id: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = speakingPromptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { cueCardText, ...rest } = parsed.data;

  await prisma.speakingPrompt.update({
    where: { id },
    data: { ...rest, cueCardText: cueCardText || null },
  });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.update", target: `speakingPrompt:${id}` },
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
    const test = await insertTestFromImport(data.slug, data);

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

export async function updateTest(testId: string, input: unknown): Promise<ActionResult> {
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

  const attempts = await prisma.testAttempt.count({ where: { testId } });
  if (attempts > 0) {
    return {
      ok: false,
      error: "This test has student attempts and can't be edited — unpublish it instead.",
    };
  }

  const slugConflict = await prisma.test.findFirst({
    where: { slug: data.slug, id: { not: testId } },
  });
  if (slugConflict) {
    return { ok: false, error: `A different test already uses slug "${data.slug}".` };
  }

  try {
    await updateTestFromImport(testId, data.slug, data);
    await prisma.auditLog.create({
      data: { userId: admin.id, action: "content.update", target: `test:${testId}` },
    });
  } catch (error) {
    console.error("updateTest failed:", error);
    return { ok: false, error: "Could not update the test — check the JSON structure." };
  }

  revalidatePath("/admin/content");
  return { ok: true };
}

export async function attachTestAudio(audioId: string, url: string): Promise<ActionResult> {
  const admin = await requireAdmin();

  if (!url.trim()) {
    return { ok: false, error: "A URL is required." };
  }

  await prisma.audio.update({ where: { id: audioId }, data: { url } });
  await prisma.auditLog.create({
    data: { userId: admin.id, action: "content.attach_audio", target: `audio:${audioId}` },
  });

  revalidatePath("/admin/content");
  return { ok: true };
}
