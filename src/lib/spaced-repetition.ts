export type ReviewQuality = "again" | "hard" | "good" | "easy";

const MASTERY_DELTA: Record<ReviewQuality, number> = {
  again: -20,
  hard: 8,
  good: 18,
  easy: 28,
};

/**
 * Interval scales with current mastery so well-known words get pushed
 * further out while shaky ones come back soon — a lightweight SM-2-style
 * curve rather than the full algorithm.
 */
const BASE_INTERVAL_DAYS: Record<ReviewQuality, number> = {
  again: 1 / 144, // ~10 minutes
  hard: 1,
  good: 3,
  easy: 7,
};

export function nextReviewState(
  currentMasteryPercent: number,
  quality: ReviewQuality,
  now: Date = new Date(),
): { masteryPercent: number; nextReviewAt: Date } {
  const masteryPercent = Math.max(
    0,
    Math.min(100, currentMasteryPercent + MASTERY_DELTA[quality]),
  );

  const masteryMultiplier = 1 + masteryPercent / 50; // 1x at 0%, 3x at 100%
  const intervalDays =
    quality === "again" ? BASE_INTERVAL_DAYS.again : BASE_INTERVAL_DAYS[quality] * masteryMultiplier;

  const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return { masteryPercent, nextReviewAt };
}
