import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { skipAuth } from "../lib/authConfig";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { clearClientAuthStorage } from "../lib/authStorage";
import { activateDemoSession } from "../lib/demoSession";
import { AuthECG } from "../components/AuthECG";

export function Login() {
  const session = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pulse, setPulse] = useState(false);

  if (skipAuth) return <Navigate to="/dashboard" replace />;
  if (session) return <Navigate to="/dashboard" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    setPulse(true);
    try {
      if (!supabaseConfigured) {
        setErr(
          "Set VITE_SUPABASE_URL and the real anon JWT in VITE_SUPABASE_ANON_KEY (.env) from Supabase → Settings → API."
        );
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate("/dashboard");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setLoading(false);
      setTimeout(() => setPulse(false), 600);
    }
  };

  return (
    <div className="sp-bg relative flex min-h-screen flex-col items-center justify-center px-4">
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border-dim)] bg-[var(--bg-card)] p-8 shadow-[0_0_40px_rgba(0,255,209,0.08)]">
        <div className="mb-6 flex flex-col items-center">
          <AuthECG size={100} className={pulse ? "scale-105" : ""} />
          <h1 className="font-heading mt-4 text-xl font-bold tracking-[0.15em] text-[var(--text-primary)]">
            STUDENTPULSE
          </h1>
          <p className="font-data mt-2 text-[10px] tracking-[0.3em] text-[var(--text-muted)]">
            BIOMETRIC INTELLIGENCE PLATFORM
          </p>
        </div>
        {registered && (
          <p className="font-data mb-4 rounded-lg border border-[var(--accent-cyan)] bg-[rgba(0,255,209,0.08)] px-3 py-2 text-center text-xs text-[var(--accent-cyan)]">
            Account created. If your project requires email confirmation, open the link in
            your inbox, then sign in below.
          </p>
        )}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2.5 font-body text-sm text-[var(--text-primary)] outline-none ring-0 transition focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
            />
          </div>
          <div>
            <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2.5 font-body text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
            />
          </div>
          {err && (
            <p className="font-data text-xs text-[var(--accent-red)]">{err}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            onMouseEnter={() => setPulse(true)}
            onMouseLeave={() => setPulse(false)}
            className="font-heading w-full rounded-lg bg-[rgba(0,255,209,0.12)] py-3 text-sm font-semibold tracking-widest text-[var(--accent-cyan)] ring-1 ring-[var(--border-glow)] transition hover:bg-[rgba(0,255,209,0.2)] disabled:opacity-50"
          >
            {loading ? "AUTHENTICATING…" : "ENTER SYSTEM"}
          </button>
        </form>
        <p className="mt-6 text-center font-body text-sm text-[var(--text-muted)]">
          No credentials?{" "}
          <Link
            to="/signup"
            className="text-[var(--accent-cyan)] hover:underline"
          >
            Register
          </Link>
        </p>
        {!skipAuth && (
          <button
            type="button"
            onClick={() => {
              clearClientAuthStorage();
              window.location.reload();
            }}
            className="font-data mt-4 w-full rounded-lg border border-[var(--border-dim)] py-2 text-[10px] tracking-wider text-[var(--text-muted)] transition hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
          >
            Clear saved login on this device and reload
          </button>
        )}
        {!supabaseConfigured && !skipAuth && (
          <button
            type="button"
            onClick={() => {
              activateDemoSession();
              navigate("/dashboard");
            }}
            className="font-data mt-4 w-full rounded-lg border border-dashed border-[var(--border-dim)] py-2 text-xs text-[var(--text-muted)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
          >
            Enter demo without Supabase
          </button>
        )}
      </div>
    </div>
  );
}
