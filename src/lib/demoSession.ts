import type { Session, User } from "@supabase/supabase-js";

export const DEMO_STORAGE_KEY = "studentpulse-demo";

const demoUser = {
  id: "00000000-0000-4000-8000-000000000001",
  aud: "authenticated",
  role: "authenticated",
  email: "demo@studentpulse.local",
  app_metadata: {},
  user_metadata: {},
  created_at: new Date().toISOString(),
} as User;

export function getDemoSession(): Session {
  return {
    access_token: "demo",
    refresh_token: "demo",
    expires_in: 999999,
    expires_at: Math.floor(Date.now() / 1000) + 999999,
    token_type: "bearer",
    user: demoUser,
  };
}

export function isDemoSessionActive(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(DEMO_STORAGE_KEY) === "1";
}

export function activateDemoSession(): void {
  sessionStorage.setItem(DEMO_STORAGE_KEY, "1");
}

export function clearDemoSession(): void {
  sessionStorage.removeItem(DEMO_STORAGE_KEY);
}
