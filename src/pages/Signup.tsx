import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { skipAuth } from "../lib/authConfig";
import { clearClientAuthStorage } from "../lib/authStorage";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { AuthECG } from "../components/AuthECG";

export function Signup() {
  const session = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [roll, setRoll] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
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
          "Set VITE_SUPABASE_URL and the real anon JWT in VITE_SUPABASE_ANON_KEY (.env). It must be the anon public key from Supabase → Settings → API, not placeholder text."
        );
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            roll_number: roll,
            branch,
            year,
          },
        },
      });
      if (error) throw error;

      // Profile row is created by DB trigger `handle_new_user` (see migration), so this
      // works even when email confirmation is ON and there is no session yet.
      if (data.session) {
        navigate("/dashboard");
      } else {
        navigate("/login?registered=1");
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Signup failed");
    } finally {
      setLoading(false);
      setTimeout(() => setPulse(false), 600);
    }
  };

  return (
    <div className="sp-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border-dim)] bg-[var(--bg-card)] p-8 shadow-[0_0_40px_rgba(0,255,209,0.08)]">
        <div className="mb-6 flex flex-col items-center">
          <AuthECG size={96} className={pulse ? "scale-105" : ""} />
          <h1 className="font-heading mt-4 text-xl font-bold tracking-[0.15em] text-[var(--text-primary)]">
            ENROLL
          </h1>
          <p className="font-data mt-2 text-[10px] tracking-[0.3em] text-[var(--text-muted)]">
            BIOMETRIC INTELLIGENCE PLATFORM
          </p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Full Name
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
            <div>
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Roll Number
              </label>
              <input
                required
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
            <div>
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Year
              </label>
              <input
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year 2"
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
            <div className="col-span-2">
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Branch
              </label>
              <input
                required
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
            <div className="col-span-2">
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
            <div className="col-span-2">
              <label className="font-heading text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)] focus:ring-2 focus:ring-[rgba(0,255,209,0.25)]"
              />
            </div>
          </div>
          {err && (
            <p className="font-data text-xs text-[var(--accent-red)]">{err}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            onMouseEnter={() => setPulse(true)}
            onMouseLeave={() => setPulse(false)}
            className="font-heading mt-2 w-full rounded-lg bg-[rgba(0,255,209,0.12)] py-3 text-sm font-semibold tracking-widest text-[var(--accent-cyan)] ring-1 ring-[var(--border-glow)] transition hover:bg-[rgba(0,255,209,0.2)] disabled:opacity-50"
          >
            {loading ? "CREATING…" : "CREATE ACCOUNT"}
          </button>
        </form>
        <p className="mt-6 text-center font-body text-sm text-[var(--text-muted)]">
          Already enrolled?{" "}
          <Link to="/login" className="text-[var(--accent-cyan)] hover:underline">
            Sign in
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
      </div>
    </div>
  );
}
