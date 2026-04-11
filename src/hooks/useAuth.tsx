import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { skipAuth } from "../lib/authConfig";
import { clearDemoSession, getDemoSession, isDemoSessionActive } from "../lib/demoSession";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { clearClientAuthStorage } from "../lib/authStorage";

function initialSession(): Session | null | undefined {
  if (typeof window === "undefined") return undefined;
  if (skipAuth) return getDemoSession();
  if (!supabaseConfigured && isDemoSessionActive()) return getDemoSession();
  return undefined;
}

type AuthContextValue = {
  session: Session | null | undefined;
  signOutEverywhere: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [session, setSession] = useState<Session | null | undefined>(
    initialSession
  );

  useEffect(() => {
    if (skipAuth) {
      setSession(getDemoSession());
      return;
    }
    if (!supabaseConfigured) {
      setSession(isDemoSessionActive() ? getDemoSession() : null);
    }
  }, [skipAuth, pathname, supabaseConfigured]);

  useEffect(() => {
    if (skipAuth || !supabaseConfigured) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        console.warn("[StudentPulse] getSession failed:", error.message);
        void supabase.auth.signOut();
        setSession(null);
        return;
      }
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [skipAuth, supabaseConfigured]);

  const signOutEverywhere = useCallback(async () => {
    if (skipAuth) return;
    clearDemoSession();
    if (supabaseConfigured) {
      await supabase.auth.signOut();
      clearClientAuthStorage();
    }
  }, []);

  const value = useMemo(
    () => ({ session, signOutEverywhere }),
    [session, signOutEverywhere]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): Session | null | undefined {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx.session;
}

export function useSignOut() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useSignOut must be used within AuthProvider");
  return ctx.signOutEverywhere;
}
