import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { SensorCard } from "../components/SensorCard";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { MOCK_STUDENT } from "../lib/mockData";

export function ProfilePage() {
  const session = useAuth();
  const uid = session?.user?.id;
  const [fullName, setFullName] = useState(MOCK_STUDENT.full_name);
  const [roll, setRoll] = useState(MOCK_STUDENT.roll_number);
  const [branch, setBranch] = useState(MOCK_STUDENT.branch);
  const [year, setYear] = useState(MOCK_STUDENT.year);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (session?.user?.email) setEmail(session.user.email);
  }, [session]);

  useEffect(() => {
    if (!uid || !supabaseConfigured) return;
    void (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();

      if (data) {
        setFullName(data.full_name || "");
        setRoll(data.roll_number || "");
        setBranch(data.branch || "");
        setYear(data.year || "");
      }
    })();
  }, [uid]);

  const save = async () => {
    setMsg(null);
    if (!uid || !supabaseConfigured) {
      setMsg("Configure Supabase to persist profile.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: uid,
      full_name: fullName,
      roll_number: roll,
      branch,
      year,
    });
    setSaving(false);
    setMsg(error ? error.message : "Profile saved.");
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
          STUDENT PROFILE
        </h1>
        <p className="font-body mt-1 text-[var(--text-primary)]">
          Identity and enrollment metadata.
        </p>
      </div>

      <SensorCard>
        <div className="space-y-4">
          <div>
            <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
              Email
            </label>
            <input
              readOnly
              value={email}
              className="mt-1 w-full cursor-not-allowed rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm text-[var(--text-muted)]"
            />
          </div>
          <div>
            <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
              Full name
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                Roll number
              </label>
              <input
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm outline-none focus:border-[var(--accent-cyan)]"
              />
            </div>
            <div>
              <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                Year
              </label>
              <input
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)]"
              />
            </div>
          </div>
          <div>
            <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
              Branch
            </label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)]"
            />
          </div>
          {msg && (
            <p className="font-data text-xs text-[var(--accent-cyan)]">{msg}</p>
          )}
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="font-heading w-full rounded-lg bg-[rgba(0,255,209,0.12)] py-2.5 text-xs font-semibold tracking-widest text-[var(--accent-cyan)] ring-1 ring-[var(--border-glow)] transition hover:bg-[rgba(0,255,209,0.2)] disabled:opacity-50"
          >
            {saving ? "SAVING…" : "SAVE PROFILE"}
          </button>
        </div>
      </SensorCard>
    </div>
  );
}
