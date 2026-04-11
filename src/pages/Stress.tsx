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
import { SensorCard } from "../components/SensorCard";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { type StudySessionRow } from "../lib/stress";
import { TABLE_STUDY_SESSIONS } from "../lib/tables";

type Row = {
  id: string;
  subject: string;
  stress_score: number;
  stress_level: string;
  recorded_at: string;
};

export function StressPage() {
  const [history, setHistory] = useState<Row[]>([]);

  const subjectBars = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of [...history].reverse()) {
      map.set(r.subject, r.stress_score);
    }
    return [...map.entries()].map(([name, score]) => ({ name, score }));
  }, [history]);

  useEffect(() => {
    if (!supabaseConfigured) {
      setHistory([]);
      return;
    }

    void (async () => {
      const { data, error } = await supabase
        .from(TABLE_STUDY_SESSIONS)
        .select(
          "id, created_at, subject, duration_minutes, attendance, total_marks, stress_score, stress_level"
        )
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) {
        if (import.meta.env.DEV) {
          console.warn("[Stress]", error.message);
        }
        setHistory([]);
        return;
      }

      const rows: Row[] = (data as StudySessionRow[]).map((raw) => ({
        id: String(raw.id),
        subject: raw.subject?.trim() || "—",
        stress_score: Number(raw.stress_score ?? 0),
        stress_level: String(raw.stress_level ?? "—"),
        recorded_at: raw.created_at ?? new Date().toISOString(),
      }));
      setHistory(rows);
    })();
  }, [supabaseConfigured]);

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
      </div>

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
