import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/server/db/client";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Issues a single-use token for a purpose ("verify-email" | "reset-password"),
 * stored hashed in Auth.js's VerificationToken table. Returns the raw token
 * to send by email — it is never persisted in plaintext.
 */
export async function issueToken(
  purpose: "verify-email" | "reset-password",
  email: string,
  ttlMinutes = 60,
) {
  const identifier = `${purpose}:${email}`;
  const rawToken = randomBytes(32).toString("hex");

  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({
    data: {
      identifier,
      token: hashToken(rawToken),
      expires: new Date(Date.now() + ttlMinutes * 60 * 1000),
    },
  });

  return rawToken;
}

export async function consumeToken(
  purpose: "verify-email" | "reset-password",
  email: string,
  rawToken: string,
) {
  const identifier = `${purpose}:${email}`;
  const record = await prisma.verificationToken.findUnique({
    where: { identifier_token: { identifier, token: hashToken(rawToken) } },
  });

  if (!record || record.expires < new Date()) return false;

  await prisma.verificationToken.delete({
    where: { identifier_token: { identifier, token: hashToken(rawToken) } },
  });

  return true;
}
