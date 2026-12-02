export type ProvisionalQualification = "pending_verification" | "not_qualified";

/** The score is advisory in application code; the database remains authoritative. */
export function classifyExamScore(percentage: number, threshold = 85): ProvisionalQualification {
  if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
    throw new RangeError("Exam percentage must be between 0 and 100.");
  }
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
    throw new RangeError("Qualification threshold must be between 0 and 100.");
  }
  return percentage >= threshold ? "pending_verification" : "not_qualified";
}
