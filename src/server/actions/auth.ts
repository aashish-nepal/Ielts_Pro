"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/server/db/client";
import { consumeToken, issueToken } from "@/lib/tokens";
import {
  forgotPasswordSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import {
  emailProvider,
  passwordResetEmail,
  verifyEmail,
  welcomeEmail,
} from "@/services/email";
import { siteConfig } from "@/config/site";
import { redeemReferralCode } from "./referral";

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function registerUser(
  input: unknown,
  referralCode?: string,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, profile: { create: {} } },
  });

  if (referralCode) {
    await redeemReferralCode(referralCode, user.id).catch(() => {
      // Never fail registration because of a bad/expired referral code.
    });
  }

  const token = await issueToken("verify-email", email);
  const verifyUrl = `${siteConfig.url}/verify-email?email=${encodeURIComponent(email)}&token=${token}`;

  await emailProvider.send({ to: email, ...welcomeEmail(name) });
  await emailProvider.send({ to: email, ...verifyEmail(verifyUrl) });

  return { ok: true };
}

export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid email" };

  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return ok to avoid leaking which emails are registered.
  if (!user || !user.passwordHash) return { ok: true };

  const token = await issueToken("reset-password", email);
  const resetUrl = `${siteConfig.url}/reset-password?email=${encodeURIComponent(email)}&token=${token}`;
  await emailProvider.send({ to: email, ...passwordResetEmail(resetUrl) });

  return { ok: true };
}

export async function resetPassword(
  email: string,
  input: unknown,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const valid = await consumeToken("reset-password", email, parsed.data.token);
  if (!valid) return { ok: false, error: "This reset link is invalid or has expired." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.update({ where: { email }, data: { passwordHash } });

  return { ok: true };
}

export async function verifyEmailToken(
  email: string,
  token: string,
): Promise<ActionResult> {
  const valid = await consumeToken("verify-email", email, token);
  if (!valid) return { ok: false, error: "This verification link is invalid or has expired." };

  await prisma.user.update({
    where: { email },
    data: { emailVerified: new Date() },
  });

  return { ok: true };
}
