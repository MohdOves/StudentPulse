import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Brain,
  ForkKnife,
  Leaf,
  Radio,
  Wifi,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../hooks/useAuth";
import { useCountUp } from "../hooks/useCountUp";
import { SensorCard } from "../components/SensorCard";
import { ActivityRing } from "../components/gauges/ActivityRing";
import { SemicircleGauge } from "../components/gauges/SemicircleGauge";
import { SweepGauge270 } from "../components/gauges/SweepGauge270";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { MOCK_STRESS } from "../lib/mockData";
import {
  coerceSensorRow,
  gasToAirIndex,
  mapFoodRowToMeal,
  sensorRowToEnvCard,
  type FoodRow,
} from "../lib/sensorFoodMappers";
import { TABLE_FOOD, TABLE_SENSOR } from "../lib/tables";
import {
  activityScore,
  environmentScore,
  nutritionScore,
  overallWellness,
  stressWellnessComponent,
} from "../lib/wellness";

type EnvRow = {
  aqi: number;
  temperature: number;
  humidity: number;
  aqi_status: string;
  device_id: string;
  recorded_at: string;
};

const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

export function Dashboard() {
  const session = useAuth();
  const uid = session?.user?.id;

  const [nutrition, setNutrition] = useState({
    cal: 0,
    p: 0,
    c: 0,
    f: 0,
    lastMeal: "",
  });

  const [env, setEnv] = useState<EnvRow>({
    aqi: 0,
    temperature: 0,
    humidity: 0,
    aqi_status: "Good",
    device_id: "ESP32",
    recorded_at: new Date().toISOString(),
  });

  const [aqiSpark, setAqiSpark] = useState<number[]>([]);

  const [stress, setStress] = useState({
    score: MOCK_STRESS.stress_score,
    level: MOCK_STRESS.stress_level as "Low" | "Medium" | "High" | "Critical",
    marks: MOCK_STRESS.marks_obtained,
    total: MOCK_STRESS.total_marks,
    hours: MOCK_STRESS.hours_studied,
    att: MOCK_STRESS.attendance_percent,
    at: MOCK_STRESS.recorded_at,
  });

  const [activity, setActivity] = useState({
    type: "running" as string,
    minutes: 45,
    steps: 6200,
    calories: 310,
    at: new Date().toISOString(),
  });

  const [cal7, setCal7] = useState<number[]>(() => Array(7).fill(0));
  const [act7, setAct7] = useState<number[]>(() => Array(7).fill(0));

  useEffect(() => {
    if (!supabaseConfigured) return;

    const load = async () => {
      const days: string[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        days.push(d.toISOString().split("T")[0]);
      }

      const { data: foodRows, error: foodErr } = await supabase
        .from(TABLE_FOOD)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(80);

      if (import.meta.env.DEV && foodErr) {
        console.warn("[Dashboard] food:", foodErr.message);
      }

      if (foodRows?.length) {
        const mapped = (foodRows as FoodRow[]).map(mapFoodRowToMeal);
        setNutrition({
          cal: mapped.reduce((s, m) => s + m.total_calories, 0),
          p: mapped.reduce((s, m) => s + m.total_protein_g, 0),
          c: mapped.reduce((s, m) => s + m.total_carbs_g, 0),
          f: mapped.reduce((s, m) => s + m.total_fat_g, 0),
          lastMeal: mapped[0]?.logged_at ?? "",
        });
      } else {
        setNutrition({ cal: 0, p: 0, c: 0, f: 0, lastMeal: "" });
      }

      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      const { data: weekFood, error: weekFoodErr } = await supabase
        .from(TABLE_FOOD)
        .select("*")
        .gte("created_at", weekStart.toISOString())
        .order("created_at", { ascending: false })
        .limit(500);

      if (import.meta.env.DEV && weekFoodErr) {
        console.warn("[Dashboard] week food:", weekFoodErr.message);
      }

      if (weekFood?.length) {
        const byDay = new Map<string, number>();
        for (const row of weekFood) {
          const m = mapFoodRowToMeal(row as FoodRow);
          const k = new Date(m.logged_at).toISOString().split("T")[0];
          byDay.set(k, (byDay.get(k) ?? 0) + m.total_calories);
        }
        setCal7(days.map((d) => byDay.get(d) ?? 0));
      } else {
        setCal7(days.map(() => 0));
      }

      const { data: latestS, error: sensorErr } = await supabase
        .from(TABLE_SENSOR)
        .select("*")
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (import.meta.env.DEV && sensorErr) {
        console.warn("[Dashboard] sensor:", sensorErr.message);
      }

      if (latestS) {
        const card = sensorRowToEnvCard(coerceSensorRow(latestS));
        setEnv({
          aqi: card.aqi,
          temperature: card.temperature,
          humidity: card.humidity,
          aqi_status: card.aqi_status,
          device_id: card.device_id,
          recorded_at: card.recorded_at,
        });
      }

      const { data: s8, error: s8Err } = await supabase
        .from(TABLE_SENSOR)
        .select("gas_raw, gas_delta")
        .order("id", { ascending: false })
        .limit(8);

      if (import.meta.env.DEV && s8Err) {
        console.warn("[Dashboard] sensor spark:", s8Err.message);
      }

      if (s8?.length) {
        setAqiSpark(
          [...s8].reverse().map((r) =>
            gasToAirIndex(
              (r as { gas_raw?: number | null; gas_delta?: number | null })
                .gas_raw ?? (r as { gas_delta?: number | null }).gas_delta
            )
          )
        );
      } else {
        setAqiSpark([]);
      }

      if (!uid) {
        setAct7(Array.from({ length: 7 }, () => 0));
        return;
      }

      const { data: s } = await supabase
        .from("stress_records")
        .select("*")
        .eq("student_id", uid)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (s) {
        setStress({
          score: s.stress_score,
          level: s.stress_level as typeof stress.level,
          marks: s.marks_obtained,
          total: s.total_marks,
          hours: s.hours_studied,
          att: s.attendance_percent,
          at: s.recorded_at,
        });
      }

      const { data: a } = await supabase
        .from("activity_logs")
        .select("*")
        .eq("student_id", uid)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (a) {
        setActivity({
          type: a.activity_type,
          minutes: a.duration_minutes,
          steps: a.steps,
          calories: a.calories_burned,
          at: a.recorded_at,
        });
      }

      const { data: weekAct } = await supabase
        .from("activity_logs")
        .select("recorded_at, duration_minutes")
        .eq("student_id", uid)
        .gte("recorded_at", days[0]);

      if (weekAct?.length) {
        const byDay = new Map<string, number>();
        for (const row of weekAct) {
          const k = row.recorded_at.slice(0, 10);
          byDay.set(k, (byDay.get(k) ?? 0) + (row.duration_minutes ?? 0));
        }
        setAct7(days.map((d) => byDay.get(d) ?? 0));
      } else {
        setAct7(days.map(() => 0));
      }
    };

    void load();

    const ch = supabase
      .channel("env-live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: TABLE_SENSOR },
        (payload) => {
          const card = sensorRowToEnvCard(coerceSensorRow(payload.new));
          setEnv({
            aqi: card.aqi,
            temperature: card.temperature,
            humidity: card.humidity,
            aqi_status: card.aqi_status,
            device_id: card.device_id,
            recorded_at: card.recorded_at,
          });
          setAqiSpark((prev) => [...prev.slice(-7), card.aqi]);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(ch);
    };
  }, [uid, supabaseConfigured]);

  const calGoal = 2200;
  const withinRange = nutrition.cal <= calGoal * 1.05;

  const nScore = nutritionScore(nutrition.cal, nutrition.p, calGoal);
  const eScore = environmentScore(env.aqi);
  const sWell = stressWellnessComponent(stress.score);
  const aScore = activityScore(activity.minutes, 60);
  const wellness = overallWellness(nScore, eScore, sWell, aScore);

  const stressAccent =
    stress.level === "Low"
      ? "var(--accent-green)"
      : stress.level === "Medium"
        ? "var(--accent-amber)"
        : "var(--accent-red)";

  const aqiColor =
    env.aqi <= 50
      ? "var(--accent-green)"
      : env.aqi <= 100
        ? "var(--accent-amber)"
        : "var(--accent-red)";

  const aqiBadge =
    env.aqi_status === "Good"
      ? "bg-[rgba(0,227,150,0.15)] text-[var(--accent-green)]"
      : env.aqi_status === "Moderate"
        ? "bg-[rgba(255,184,0,0.12)] text-[var(--accent-amber)]"
        : env.aqi_status === "Unhealthy"
          ? "bg-[rgba(255,184,0,0.12)] text-[var(--accent-amber)]"
          : "bg-[rgba(255,69,96,0.12)] text-[var(--accent-red)]";

  const calCount = useCountUp(nutrition.cal, 800, 0);
  const aqiCount = useCountUp(env.aqi, 800, 0);
  const stressCount = useCountUp(stress.score, 800, 0);
  const actMinCount = useCountUp(activity.minutes, 800, 0);
  const wellnessCount = useCountUp(wellness, 800, 0);

  const barDataCal = useMemo(
    () =>
      cal7.map((v, i) => ({
        name: dayLabels[i] ?? String(i),
        kcal: Math.round(v),
      })),
    [cal7]
  );

  const barDataAct = useMemo(
    () =>
      act7.map((v, i) => ({
        name: dayLabels[i] ?? String(i),
        min: Math.round(v),
      })),
    [act7]
  );

  const wellnessColor =
    wellness > 75
      ? "var(--accent-green)"
      : wellness >= 50
        ? "var(--accent-amber)"
        : "var(--accent-red)";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
          MISSION OVERVIEW
        </h1>
        <p className="font-body mt-1 text-[var(--text-primary)]">
          Real-time wellness telemetry for your student profile.
        </p>
      </div>

      {/* Section A — 4 cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
        <SensorCard delayMs={0} className="border-[var(--border-dim)]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <ForkKnife className="text-[var(--accent-cyan)]" size={18} />
              <span className="font-heading text-xs font-bold tracking-[0.2em] text-[var(--accent-cyan)]">
                NUTRITION MONITOR
              </span>
            </div>
            <Leaf className="text-[var(--text-muted)]" size={16} />
          </div>
          <div className="mt-4 font-data text-[48px] leading-none text-[var(--accent-cyan)]"
            style={{ textShadow: "0 0 20px rgba(0,255,209,0.25)" }}>
            {Math.round(calCount)}
          </div>
          <p className="font-data mt-1 text-xs text-[var(--text-muted)]">
            kcal (recent meals, same as Nutrition)
          </p>
          <div className="mt-4 space-y-2">
            {[
              { label: "Protein", g: nutrition.p, c: "var(--accent-cyan)" },
              { label: "Carbs", g: nutrition.c, c: "var(--accent-amber)" },
              { label: "Fat", g: nutrition.f, c: "var(--accent-red)" },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between font-data text-[10px] text-[var(--text-muted)]">
                  <span>{m.label}</span>
                  <span>{m.g.toFixed(0)}g</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(90,112,144,0.25)]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (m.g / 250) * 100)}%`,
                      background: m.c,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${withinRange ? "bg-[var(--accent-green)]" : "bg-[var(--accent-amber)]"}`}
            />
            <span
              className={`font-heading text-xs tracking-wider ${withinRange ? "text-[var(--accent-green)]" : "text-[var(--accent-amber)]"}`}
            >
              {withinRange ? "WITHIN RANGE" : "OVER LIMIT"}
            </span>
          </div>
          <p className="font-data mt-2 text-[10px] text-[var(--text-muted)]">
            Last meal:{" "}
            {nutrition.lastMeal
              ? new Date(nutrition.lastMeal).toLocaleString()
              : "—"}
          </p>
        </SensorCard>

        <SensorCard delayMs={80}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wifi className="text-[var(--accent-amber)]" size={18} />
              <span className="font-heading text-xs font-bold tracking-[0.2em] text-[var(--text-primary)]">
                ENV SENSOR NODE
              </span>
            </div>
            <Radio className="text-[var(--accent-cyan)]" size={16} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div>
              <div
                className="font-data text-3xl font-semibold"
                style={{ color: aqiColor, textShadow: `0 0 16px ${aqiColor}44` }}
              >
                {Math.round(aqiCount)}
              </div>
              <div className="font-heading text-[9px] text-[var(--text-muted)]">
                AQI
              </div>
            </div>
            <div>
              <div className="font-data text-lg text-[var(--text-primary)]">
                {env.temperature.toFixed(1)}°C
              </div>
              <div className="font-heading text-[9px] text-[var(--text-muted)]">
                TEMP
              </div>
            </div>
            <div>
              <div className="font-data text-lg text-[var(--text-primary)]">
                {Math.round(env.humidity)}%
              </div>
              <div className="font-heading text-[9px] text-[var(--text-muted)]">
                HUMIDITY
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`font-heading rounded px-2 py-0.5 text-[10px] tracking-widest ${aqiBadge}`}
            >
              {env.aqi_status.toUpperCase()}
            </span>
            <span className="sensor-pulse inline-flex items-center gap-1 font-data text-[10px] text-[var(--accent-cyan)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)]" />
              LIVE — {env.device_id}
            </span>
          </div>
          <div className="mt-3 h-[60px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={aqiSpark.map((v, i) => ({ i, v }))}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--accent-cyan)"
                  strokeWidth={2}
                  dot={false}
                  animationDuration={900}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SensorCard>

        <SensorCard delayMs={160}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Brain className="text-[var(--accent-amber)]" size={18} />
              <span className="font-heading text-xs font-bold tracking-[0.2em] text-[var(--text-primary)]">
                STRESS INDEX
              </span>
            </div>
          </div>
          <SemicircleGauge
            value={stressCount}
            accent={stressAccent}
            label={stress.level.toUpperCase()}
          />
          <div className="mt-2 space-y-2">
            {[
              {
                label: "Marks performance",
                w: stress.total ? (stress.marks / stress.total) * 100 : 0,
              },
              { label: "Attendance", w: stress.att },
              {
                label: "Study hours",
                w: (Math.min(stress.hours, 8) / 8) * 100,
              },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between font-data text-[10px] text-[var(--text-muted)]">
                  <span>{b.label}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(90,112,144,0.25)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-amber)]"
                    style={{ width: `${Math.min(100, b.w)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="font-data mt-2 text-[10px] text-[var(--text-muted)]">
            Last assessed: {new Date(stress.at).toLocaleString()}
          </p>
        </SensorCard>

        <SensorCard delayMs={240}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="text-[var(--accent-green)]" size={18} />
              <span className="font-heading text-xs font-bold tracking-[0.2em] text-[var(--accent-green)]">
                ACTIVITY TRACKER
              </span>
            </div>
          </div>
          <div className="mt-2 flex flex-col items-center">
            <ActivityRing current={actMinCount} goal={60} />
            <span className="font-heading mt-2 rounded border border-[var(--border-dim)] px-3 py-1 text-[10px] tracking-[0.2em] text-[var(--accent-green)]">
              {activity.type.toUpperCase()}
            </span>
            <div className="mt-3 flex w-full justify-between font-data text-xs text-[var(--text-muted)]">
              <span>Steps: {activity.steps.toLocaleString()}</span>
              <span>{Math.round(activity.calories)} kcal burned</span>
            </div>
          </div>
          <div className="mt-3 h-[80px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barDataAct}>
                <Bar dataKey="min" animationDuration={900} radius={[4, 4, 0, 0]}>
                  {barDataAct.map((_, i) => (
                    <Cell
                      key={i}
                      fill="var(--accent-green)"
                      fillOpacity={0.35 + (i % 3) * 0.1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SensorCard>
      </div>

      {/* Section B — Wellness */}
      <SensorCard className="relative overflow-hidden">
        <div className="text-center">
          <h2 className="font-heading text-sm font-bold tracking-[0.2em] text-[var(--text-primary)]">
            OVERALL WELLNESS SCORE
          </h2>
          <p className="font-data mt-1 text-[10px] tracking-[0.35em] text-[var(--text-muted)]">
            COMPUTED BY STUDENTPULSE AI
          </p>
        </div>
        <div className="mt-2">
          <SweepGauge270 value={wellnessCount} color={wellnessColor} />
        </div>
        <div className="mx-auto mt-4 grid max-w-2xl gap-3 sm:grid-cols-2">
          {[
            { label: "Nutrition", v: nScore, c: "var(--accent-cyan)" },
            { label: "Environment", v: eScore, c: "var(--accent-cyan)" },
            { label: "Stress", v: sWell, c: "var(--accent-amber)" },
            { label: "Activity", v: aScore, c: "var(--accent-green)" },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between font-data text-[10px] text-[var(--text-muted)]">
                <span>{row.label}</span>
                <span>{row.v}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[rgba(90,112,144,0.25)]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${row.v}%`,
                    background: row.c,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </SensorCard>

      {/* Section C — charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <SensorCard>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
            Daily calories (7d)
          </h3>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={barDataCal}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#5a7090', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: '#0d1525',
                    border: '1px solid rgba(0,255,209,0.15)',
                    borderRadius: 8,
                  }}
                  labelStyle={{ color: '#e8f0ff' }}
                />
                <Line
                  type="monotone"
                  dataKey="kcal"
                  stroke="var(--accent-cyan)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "var(--accent-cyan)" }}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SensorCard>
        <SensorCard>
          <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-green)]">
            Activity minutes (7d)
          </h3>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barDataAct}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#5a7090', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: '#0d1525',
                    border: '1px solid rgba(0,227,150,0.2)',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="min" fill="var(--accent-green)" animationDuration={1000} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SensorCard>
      </div>
    </div>
  );
}
