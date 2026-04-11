/** Supabase public table names (override via .env if yours differ). */
export const TABLE_FOOD =
  (import.meta.env.VITE_TABLE_FOOD as string | undefined) || "food-table";
export const TABLE_SENSOR =
  (import.meta.env.VITE_TABLE_SENSOR as string | undefined) || "sensor_data";
export const TABLE_FITNESS =
  (import.meta.env.VITE_TABLE_FITNESS as string | undefined) || "fitness_logs";
export const TABLE_STUDY_SESSIONS =
  (import.meta.env.VITE_TABLE_STUDY_SESSIONS as string | undefined) ||
  "study_sessions";
