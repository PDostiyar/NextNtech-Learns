import { describe, expect, it } from "vitest";
import { contrast, solidPair, textOn } from "@/lib/course-style";

const COURSE_COLORS = ["#2EC4B6", "#2A4BAE", "#F5A524", "#7C5CD6", "#E4572E", "#2E933C"];

describe("course colors", () => {
  it("picks ink on light course colors and white on dark ones", () => {
    expect(textOn("#F5A524")).toBe("var(--color-ink)");
    expect(textOn("#2EC4B6")).toBe("var(--color-ink)");
    expect(textOn("#2A4BAE")).toBe("#fff");
  });
  it("keeps the brand color when it is already readable", () => {
    expect(solidPair("#2A4BAE").bg).toBe("#2A4BAE");
    expect(solidPair("#F5A524").bg).toBe("#F5A524");
  });
  it("gives every course a filled button with ≥ 4.5:1 text contrast", () => {
    for (const c of COURSE_COLORS) {
      const { bg, fg } = solidPair(c);
      expect(contrast(bg, fg), c).toBeGreaterThanOrEqual(4.5);
    }
  });
});
