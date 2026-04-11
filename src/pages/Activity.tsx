import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { useCountUp } from "../hooks/useCountUp";
import { SensorCard } from "../components/SensorCard";

const days = ["M", "T", "W", "T", "F", "S", "S"];

/** Demo-only fitness data (no Supabase / no Google Fit on this page). */
const MOCK_TODAY = {
  source: "demo_watch",
  minutes: 52,
  steps: 8432,
  cal: 418,
  km: 6.4,
  at: new Date().toISOString(),
};

const MOCK_WEEK_MIN = [28, 35, 22, 48, 40, 55, MOCK_TODAY.minutes];

type FitnessHist = {
  id: string;
  source: string;
  distance_km: number;
  steps: number;
  calories_burned: number;
  active_minutes: number;
  recorded_at: string;
};

const MOCK_HISTORY: FitnessHist[] = [
  {
    id: "1",
    source: "demo_watch",
    distance_km: 6.4,
    steps: 8432,
    calories_burned: 418,
    active_minutes: 52,
    recorded_at: new Date().toISOString(),
  },
  {
    id: "2",
    source: "demo_watch",
    distance_km: 5.1,
    steps: 7120,
    calories_burned: 365,
    active_minutes: 44,
    recorded_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "3",
    source: "demo_watch",
    distance_km: 4.8,
    steps: 6890,
    calories_burned: 340,
    active_minutes: 38,
    recorded_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export function ActivityPage() {
  const minUp = useCountUp(MOCK_TODAY.minutes, 800, 0);
  const stepsUp = useCountUp(MOCK_TODAY.steps, 800, 0);
  const kmUp = useCountUp(MOCK_TODAY.km, 800, 2);
  const calUp = useCountUp(MOCK_TODAY.cal, 800, 0);

  const barData = MOCK_WEEK_MIN.map((v, i) => ({ name: days[i] ?? i, min: v }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
            PHYSICAL ACTIVITY
          </h1>
          <p className="font-body mt-1 text-[var(--text-primary)]">
            Sample activity metrics for demo — no login or Google Fit on this screen.
          </p>
        </div>
        <span className="font-data inline-flex items-center gap-2 rounded-full border border-[var(--border-glow)] bg-[rgba(0,227,150,0.08)] px-3 py-1.5 text-[10px] tracking-widest text-[var(--accent-green)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-green)]" />
          DEMO DATA
        </span>
      </div>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-green)]">
          Today (demo)
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">
              Active min
            </p>
            <p className="font-data text-3xl text-[var(--accent-green)]">
              {Math.round(minUp)}
            </p>
          </div>
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">Distance</p>
            <p className="font-data text-2xl text-[var(--accent-cyan)]">
              {kmUp.toFixed(2)} km
            </p>
          </div>
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">Steps</p>
            <p className="font-data text-2xl text-[var(--accent-cyan)]">
              {Math.round(stepsUp).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">Calories</p>
            <p className="font-data text-2xl text-[var(--accent-amber)]">
              {Math.round(calUp)} kcal
            </p>
          </div>
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">Source</p>
            <p className="font-heading mt-2 text-xs tracking-widest text-[var(--text-primary)]">
              {MOCK_TODAY.source.replace(/_/g, " ").toUpperCase()}
            </p>
          </div>
        </div>
      </SensorCard>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-green)]">
          Weekly active minutes (demo)
        </h3>
        <div className="mt-4 h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis
                dataKey="name"
                tick={{ fill: "#5a7090", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#0d1525",
                  border: "1px solid rgba(0,227,150,0.2)",
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="min" fill="var(--accent-green)" animationDuration={1000} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SensorCard>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--text-muted)]">
          History (demo)
        </h3>
        <div className="mt-4 space-y-2">
          {MOCK_HISTORY.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-dim)] px-3 py-2 font-data text-xs"
            >
              <span className="rounded bg-[rgba(0,227,150,0.12)] px-2 py-0.5 text-[var(--accent-green)]">
                {h.source.toUpperCase()}
              </span>
              <span className="text-[var(--text-primary)]">
                {h.distance_km.toFixed(2)} km · {h.steps.toLocaleString()} steps ·{" "}
                {Math.round(h.calories_burned)} kcal · {h.active_minutes} min
              </span>
              <span className="text-[var(--text-muted)]">
                {new Date(h.recorded_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </SensorCard>
    </div>
  );
}
