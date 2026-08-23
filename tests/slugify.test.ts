import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slugify";

describe("slugify", () => {
  it("lowercases and hyphenates spaces", () => {
    expect(slugify("Present Perfect vs. Past Simple")).toBe("present-perfect-vs-past-simple");
  });
  it("strips punctuation and collapses repeated separators", () => {
    expect(slugify("A, An, and The!!")).toBe("a-an-and-the");
  });
  it("trims leading and trailing hyphens", () => {
    expect(slugify("  --Articles--  ")).toBe("articles");
  });
});
