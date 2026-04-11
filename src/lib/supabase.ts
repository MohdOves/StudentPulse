import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AUTH_STORAGE_KEY } from "./authStorage";

const url = (import.meta.env.VITE_SUPABASE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** True if anon key looks like a JWT (not an obvious placeholder). */
function looksLikeSupabaseAnonKey(key: string): boolean {
  if (!key.startsWith("eyJ") || key.length < 80) return false;
  if (/PASTE|PLACEHOLDER|your-anon/i.test(key)) return false;
  const parts = key.split(".");
  return parts.length === 3 && parts.every((p) => p.length > 0);
}

if (import.meta.env.DEV && anon && !looksLikeSupabaseAnonKey(anon)) {
  console.warn(
    "[StudentPulse] VITE_SUPABASE_ANON_KEY is missing or not a valid JWT. Copy the anon public key from Supabase → Settings → API (not the placeholder text)."
  );
}

if (import.meta.env.DEV && anon.startsWith("eyJ")) {
  try {
    const payload = anon.split(".")[1];
    if (payload) {
      const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64 + "===".slice((b64.length + 3) % 4);
      const { role } = JSON.parse(atob(pad)) as { role?: string };
      if (role === "service_role") {
        console.warn(
          "[StudentPulse] VITE_SUPABASE_ANON_KEY is the service_role secret. Use the anon public key from Supabase → Settings → API (role must be \"anon\")."
        );
      }
    }
  } catch {
    /* ignore */
  }
}

export const supabaseConfigured = Boolean(
  url && anon && looksLikeSupabaseAnonKey(anon)
);

/** Anon client for browser; safe when env is missing (calls no-op until configured). */
export const supabase: SupabaseClient = createClient(
  url || "https://placeholder.supabase.co",
  anon || "placeholder-anon-key",
  {
    auth: {
      persistSession: true,
      storageKey: AUTH_STORAGE_KEY,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
