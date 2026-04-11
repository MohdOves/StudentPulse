/** Spec: higher score = higher stress.
 * 100 - ((marks/total)*50 + (attendance/100)*30 + min(hours,8)/8*20)
 */
export function computeStressScore(input: {
  marks_obtained: number;
  total_marks: number;
  hours_studied: number;
  attendance_percent: number;
}): number {
  const { marks_obtained, total_marks, hours_studied, attendance_percent } =
    input;
  const markTerm =
    total_marks > 0 ? (marks_obtained / total_marks) * 50 : 0;
  const attTerm = (Math.min(100, Math.max(0, attendance_percent)) / 100) * 30;
  const studyTerm = (Math.min(8, Math.max(0, hours_studied)) / 8) * 20;
  return 100 - (markTerm + attTerm + studyTerm);
}

export function stressLevel(score: number): "Low" | "Medium" | "High" | "Critical" {
  if (score < 35) return "Low";
  if (score < 55) return "Medium";
  if (score < 75) return "High";
  return "Critical";
}
