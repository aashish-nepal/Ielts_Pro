import { describe, expect, it } from "vitest";
import { nextReviewState } from "@/lib/spaced-repetition";

describe("nextReviewState", () => {
  it("drops mastery and schedules a near-term review on 'again'", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const { masteryPercent, nextReviewAt } = nextReviewState(50, "again", now);
    expect(masteryPercent).toBe(30);
    expect(nextReviewAt.getTime() - now.getTime()).toBeLessThan(20 * 60 * 1000);
  });

  it("clamps mastery to [0, 100]", () => {
    expect(nextReviewState(5, "again").masteryPercent).toBe(0);
    expect(nextReviewState(95, "easy").masteryPercent).toBe(100);
  });

  it("pushes the next review further out as mastery increases", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const low = nextReviewState(0, "good", now).nextReviewAt.getTime();
    const high = nextReviewState(90, "good", now).nextReviewAt.getTime();
    expect(high).toBeGreaterThan(low);
  });
});
