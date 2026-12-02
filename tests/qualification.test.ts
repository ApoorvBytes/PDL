import { describe, expect, it } from "vitest";
import { classifyExamScore } from "@/lib/exam/qualification";

describe("exam qualification boundary", () => {
  it("does not qualify a score below the threshold", () => {
    expect(classifyExamScore(84.99)).toBe("not_qualified");
  });

  it("marks exactly 85% provisional and still awaiting admin verification", () => {
    expect(classifyExamScore(85)).toBe("pending_verification");
  });

  it("marks a score above the threshold provisional", () => {
    expect(classifyExamScore(85.01)).toBe("pending_verification");
  });

  it("uses the configured threshold", () => {
    expect(classifyExamScore(79.99, 80)).toBe("not_qualified");
    expect(classifyExamScore(80, 80)).toBe("pending_verification");
  });

  it("rejects invalid percentages and thresholds", () => {
    expect(() => classifyExamScore(Number.NaN)).toThrow(RangeError);
    expect(() => classifyExamScore(85, 101)).toThrow(RangeError);
  });
});
