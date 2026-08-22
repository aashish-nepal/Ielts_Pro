import { randomBytes } from "node:crypto";
import { prisma } from "@/server/db/client";

function generateCode() {
  return randomBytes(4).toString("hex").toUpperCase();
}

export async function getOrCreateReferralCode(userId: string): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.referralCode) return user.referralCode;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    try {
      await prisma.user.update({ where: { id: userId }, data: { referralCode: code } });
      return code;
    } catch {
      // unique constraint collision — retry with a new code
    }
  }
  throw new Error("Could not generate a unique referral code.");
}
