import { describe, expect, it } from "vitest";
import {
  listeningBand,
  readingBand,
  roundOverallBand,
  overallBand,
} from "@/lib/band-calculator";

describe("listeningBand", () => {
  it("maps a perfect raw score to band 9", () => {
    expect(listeningBand(40)).toBe(9);
  });
  it("maps a mid raw score to the expected band", () => {
    expect(listeningBand(30)).toBe(7);
  });
  it("clamps out-of-range scores", () => {
    expect(listeningBand(-5)).toBe(2);
    expect(listeningBand(100)).toBe(9);
  });
});

describe("readingBand", () => {
  it("scores academic and general training differently for the same raw score", () => {
    expect(readingBand(30, "ACADEMIC")).toBe(7);
    expect(readingBand(30, "GENERAL_TRAINING")).toBe(6);
  });
});

describe("roundOverallBand", () => {
  it("keeps whole and half-band averages unchanged", () => {
    expect(roundOverallBand(6.0)).toBe(6.0);
    expect(roundOverallBand(6.5)).toBe(6.5);
  });
  it("rounds .25 up to the next half band", () => {
    expect(roundOverallBand(6.25)).toBe(6.5);
  });
  it("rounds .75 up to the next whole band", () => {
    expect(roundOverallBand(6.75)).toBe(7.0);
  });
});

describe("overallBand", () => {
  it("averages the four components and applies IELTS rounding", () => {
    expect(
      overallBand({ listening: 7, reading: 6.5, writing: 6, speaking: 6.5 }),
    ).toBe(6.5); // avg = 6.5
    expect(
      overallBand({ listening: 7, reading: 7, writing: 6, speaking: 6 }),
    ).toBe(6.5); // avg = 6.5
    expect(
      overallBand({ listening: 7, reading: 7, writing: 7, speaking: 6 }),
    ).toBe(7); // avg = 6.75 -> rounds up to 7
  });
});
