/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  /** Set to "true" to bypass login (dev / hackathon). */
  readonly VITE_SKIP_AUTH?: string;
  /** Override default `food_table`. */
  readonly VITE_TABLE_FOOD?: string;
  /** Override default `sensor_data`. */
  readonly VITE_TABLE_SENSOR?: string;
  /** Override default `fitness_logs` (e.g. Dashboard). */
  readonly VITE_TABLE_FITNESS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
