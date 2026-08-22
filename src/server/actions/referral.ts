"use server";

import { prisma } from "@/server/db/client";
import { auth } from "@/server/auth";
import { getOrCreateReferralCode } from "@/lib/referral";
import { awardXp } from "@/lib/gamification";

const REFERRAL_XP_BONUS = 100;

export async function getReferralSummary() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [code, referrals] = await Promise.all([
    getOrCreateReferralCode(session.user.id),
    prisma.referral.findMany({
      where: { referrerId: session.user.id },
      include: { referred: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    code,
    totalReferred: referrals.filter((r) => r.convertedAt).length,
    referrals: referrals.map((r) => ({
      name: r.referred?.name ?? "New student",
      convertedAt: r.convertedAt,
    })),
  };
}

/**
 * Called from registration once the new user exists. Silently no-ops on an
 * invalid code, a self-referral, or an already-referred user — registration
 * itself must never fail because of a bad referral code.
 */
export async function redeemReferralCode(referralCode: string, newUserId: string) {
  const referrer = await prisma.user.findUnique({ where: { referralCode } });
  if (!referrer || referrer.id === newUserId) return;

  const alreadyReferred = await prisma.referral.findUnique({ where: { referredId: newUserId } });
  if (alreadyReferred) return;

  await prisma.referral.create({
    data: {
      referrerId: referrer.id,
      referredId: newUserId,
      code: `${referralCode}-${newUserId.slice(-6)}`,
      convertedAt: new Date(),
      rewardGranted: true,
    },
  });

  await awardXp(referrer.id, REFERRAL_XP_BONUS, "REFERRAL_CONVERTED");
  await awardXp(newUserId, REFERRAL_XP_BONUS, "REFERRAL_SIGNUP");
}
