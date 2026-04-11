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

/** Row shape for `public.study_sessions` (Supabase). */
export type StudySessionRow = {
  id: number | string;
  created_at: string | null;
  subject: string | null;
  duration_minutes: number | string | null;
  attendance: number | string | null;
  total_marks: number | string | null;
  stress_score: number | string | null;
  stress_level: string | null;
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function coerceStressLevel(
  s: string | null | undefined
): "Low" | "Medium" | "High" | "Critical" {
  const x = (s ?? "").trim().toLowerCase();
  if (x.includes("critical")) return "Critical";
  if (x.includes("high")) return "High";
  if (x.includes("medium")) return "Medium";
  if (x.includes("low")) return "Low";
  return "Medium";
}

/** Map DB row → dashboard stress card (`total_marks` drives the marks bar; no separate obtained column). */
export function studySessionToDashboardStress(row: StudySessionRow) {
  const tm = num(row.total_marks);
  const att = num(row.attendance);
  const durMin = num(row.duration_minutes);
  const denom = Math.max(100, tm > 0 ? tm : 100);
  return {
    score: num(row.stress_score),
    level: coerceStressLevel(row.stress_level),
    marks: tm,
    total: denom,
    hours: durMin / 60,
    att,
    at: row.created_at ?? new Date().toISOString(),
  };
}
