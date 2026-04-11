/**
 * When true, the app skips Supabase sign-in and uses a fixed demo session.
 * Set VITE_SKIP_AUTH=false (or remove it) to require real auth again.
 */
export const skipAuth =
  import.meta.env.VITE_SKIP_AUTH === "true" ||
  import.meta.env.VITE_SKIP_AUTH === "1";
