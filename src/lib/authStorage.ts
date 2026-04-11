import { DEMO_STORAGE_KEY } from "./demoSession";

const GF_PKCE_STORAGE_KEY = "studentpulse-gf-pkce";
const GF_PENDING_SYNC_KEY = "studentpulse-gf-pending-sync";

/** Previous key — cleared on reset so old broken sessions disappear. */
const LEGACY_AUTH_STORAGE_KEY = "studentpulse-auth";

/** Bump when you need every browser to drop cached tokens (auth “from scratch”). */
export const AUTH_STORAGE_KEY = "studentpulse-auth-v2";

/** Wipe Supabase session + demo + Google Fit PKCE flags on this origin. */
export function clearClientAuthStorage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
    sessionStorage.removeItem(GF_PKCE_STORAGE_KEY);
    sessionStorage.removeItem(GF_PENDING_SYNC_KEY);
  } catch {
    /* ignore */
  }
}
