import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../hooks/useAuth";
import { SensorCard } from "../components/SensorCard";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { computeStressScore, stressLevel } from "../lib/stress";

type Row = {
  id: string;
  subject: string;
  stress_score: number;
  stress_level: string;
  recorded_at: string;
};

export function StressPage() {
  const session = useAuth();
  const uid = session?.user?.id;

  const [subject, setSubject] = useState("");
  const [marks, setMarks] = useState("");
  const [total, setTotal] = useState("");
  const [hours, setHours] = useState("");
  const [att, setAtt] = useState("");
  const [history, setHistory] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const preview = useMemo(() => {
    const m = Number(marks);
    const t = Number(total);
    const h = Number(hours);
    const a = Number(att);
    if (!Number.isFinite(m) || !Number.isFinite(t) || t <= 0) return null;
    const score = computeStressScore({
      marks_obtained: m,
      total_marks: t,
      hours_studied: h,
      attendance_percent: a,
    });
    return { score, level: stressLevel(score) };
  }, [marks, total, hours, att]);

  const subjectBars = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of history) {
      map.set(r.subject, r.stress_score);
    }
    return [...map.entries()].map(([name, score]) => ({ name, score }));
  }, [history]);

  useEffect(() => {
    if (!uid || !supabaseConfigured) {
      setHistory([]);
      return;
    }

    void (async () => {
      const { data } = await supabase
        .from("stress_records")
        .select("id, subject, stress_score, stress_level, recorded_at")
        .eq("student_id", uid)
        .order("recorded_at", { ascending: false })
        .limit(10);

      setHistory((data as Row[]) ?? []);
    })();
  }, [uid]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const m = Number(marks);
    const t = Number(total);
    const h = Number(hours);
    const a = Number(att);
    if (t <= 0) {
      setErr("Total marks must be > 0");
      return;
    }
    const stress_score = computeStressScore({
      marks_obtained: m,
      total_marks: t,
      hours_studied: h,
      attendance_percent: a,
    });
    const lvl = stressLevel(stress_score);

    if (!uid || !supabaseConfigured) {
      setHistory((prev) =>
        [
          {
            id: crypto.randomUUID(),
            subject,
            stress_score,
            stress_level: lvl,
            recorded_at: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 10)
      );
      setErr(null);
      return;
    }

    const { error } = await supabase.from("stress_records").insert({
      student_id: uid,
      subject,
      marks_obtained: m,
      total_marks: t,
      hours_studied: h,
      attendance_percent: a,
      stress_score,
      stress_level: lvl,
    });

    if (error) {
      setErr(error.message);
      return;
    }

    setHistory((prev) =>
      [
        {
          id: crypto.randomUUID(),
          subject,
          stress_score,
          stress_level: lvl,
          recorded_at: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 10)
    );
  };

  const lineData = [...history]
    .reverse()
    .map((r) => ({
      t: new Date(r.recorded_at).toLocaleDateString(),
      score: Math.round(r.stress_score * 10) / 10,
    }));

  const rowColor = (lvl: string) => {
    if (lvl === "Low") return "rgba(0,227,150,0.12)";
    if (lvl === "Medium") return "rgba(255,184,0,0.1)";
    if (lvl === "High") return "rgba(255,69,96,0.1)";
    return "rgba(255,69,96,0.18)";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
          STRESS INDEX
        </h1>
        <p className="font-body mt-1 text-[var(--text-primary)]">
          Academic load model — higher score = higher stress.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SensorCard>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-amber)]">
            New assessment
          </h3>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div>
              <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                Subject
              </label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-body text-sm outline-none focus:border-[var(--accent-cyan)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                  Marks obtained
                </label>
                <input
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm outline-none focus:border-[var(--accent-cyan)]"
                />
              </div>
              <div>
                <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                  Total marks
                </label>
                <input
                  type="number"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm outline-none focus:border-[var(--accent-cyan)]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                  Hours studied
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm outline-none focus:border-[var(--accent-cyan)]"
                />
              </div>
              <div>
                <label className="font-heading text-[10px] uppercase text-[var(--text-muted)]">
                  Attendance %
                </label>
                <input
                  type="number"
                  value={att}
                  onChange={(e) => setAtt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-dim)] bg-[var(--bg-primary)] px-3 py-2 font-data text-sm outline-none focus:border-[var(--accent-cyan)]"
                />
              </div>
            </div>
            {preview && (
              <p className="font-data text-sm text-[var(--accent-cyan)]">
                Preview: {preview.score.toFixed(1)} ({preview.level})
              </p>
            )}
            {err && (
              <p className="font-data text-xs text-[var(--accent-amber)]">{err}</p>
            )}
            <button
              type="submit"
              className="font-heading w-full rounded-lg bg-[rgba(255,184,0,0.12)] py-2.5 text-xs font-semibold tracking-widest text-[var(--accent-amber)] ring-1 ring-[rgba(255,184,0,0.35)] transition hover:bg-[rgba(255,184,0,0.2)]"
            >
              SAVE & SUBMIT
            </button>
          </form>
        </SensorCard>

        <SensorCard>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-red)]">
            Subject-wise stress
          </h3>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectBars} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fill: "#5a7090", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#0d1525",
                    border: "1px solid rgba(255,69,96,0.2)",
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="score" fill="var(--accent-red)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SensorCard>
      </div>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--text-muted)]">
          Stress history (last 10)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full max-w-full border-collapse text-left font-data text-xs">
            <thead>
              <tr className="text-[var(--text-muted)]">
                <th className="pb-2">Subject</th>
                <th className="pb-2">Score</th>
                <th className="pb-2">Level</th>
                <th className="pb-2">Recorded</th>
              </tr>
            </thead>
            <tbody>
              {history.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-[var(--border-dim)]"
                  style={{ background: rowColor(r.stress_level) }}
                >
                  <td className="py-2 pr-2 text-[var(--text-primary)]">
                    {r.subject}
                  </td>
                  <td className="py-2 pr-2 text-[var(--accent-cyan)]">
                    {r.stress_score.toFixed(1)}
                  </td>
                  <td className="py-2 pr-2">{r.stress_level}</td>
                  <td className="py-2 text-[var(--text-muted)]">
                    {new Date(r.recorded_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SensorCard>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-red)]">
          Stress trend
        </h3>
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <XAxis
                dataKey="t"
                tick={{ fill: "#5a7090", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: "#0d1525",
                  border: "1px solid rgba(255,69,96,0.2)",
                  borderRadius: 8,
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="var(--accent-red)"
                strokeWidth={2}
                dot={false}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SensorCard>
    </div>
  );
}
