/** Normalize inputs to 0–100 sub-scores, then average for overall wellness. */

export function nutritionScore(
  calories: number,
  proteinG: number,
  goalCal = 2200
): number {
  const calRatio = Math.min(1, calories / goalCal);
  const proteinOk = Math.min(1, proteinG / 60);
  return Math.round((calRatio * 0.55 + proteinOk * 0.45) * 100);
}

export function environmentScore(aqi: number): number {
  if (aqi <= 50) return 95;
  if (aqi <= 100) return 78;
  if (aqi <= 150) return 52;
  return 28;
}

/** Stress raw score: high = bad; invert for wellness component. */
export function stressWellnessComponent(stressScore: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - stressScore)));
}

export function activityScore(activeMinutes: number, goalMin = 60): number {
  return Math.min(100, Math.round((activeMinutes / goalMin) * 100));
}

export function overallWellness(
  n: number,
  e: number,
  s: number,
  a: number
): number {
  return Math.round((n + e + s + a) / 4);
}
