import { useCallback, useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { RefreshCw } from "lucide-react";
import { useCountUp } from "../hooks/useCountUp";
import { SensorCard } from "../components/SensorCard";
import { supabase, supabaseConfigured } from "../lib/supabase";
import {
  coerceSensorRow,
  gasToAirIndex,
  sensorRowToEnvCard,
} from "../lib/sensorFoodMappers";
import { TABLE_SENSOR } from "../lib/tables";

export function EnvironmentPage() {
  const [env, setEnv] = useState({
    air: 0,
    temp: 0,
    hum: 0,
    gasRaw: 0 as number | null,
    statusLabel: "—",
  });

  const [series, setSeries] = useState<{ t: string; air: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aqiUp = useCountUp(env.air, 800, 0);
  const tempUp = useCountUp(env.temp, 800, 1);
  const humUp = useCountUp(env.hum, 800, 0);

  const load = useCallback(async () => {
    if (!supabaseConfigured) {
      setError("Add VITE_SUPABASE_URL and anon key in .env");
      return;
    }
    setError(null);
    setLoading(true);

    const { data: latest, error: latestErr } = await supabase
      .from(TABLE_SENSOR)
      .select("*")
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latestErr) {
      setLoading(false);
      setError(latestErr.message);
      if (import.meta.env.DEV) {
        console.warn("[Environment] latest row:", latestErr.message);
      }
      return;
    }

    if (latest) {
      const row = coerceSensorRow(latest);
      const card = sensorRowToEnvCard(row);
      setEnv({
        air: card.aqi,
        temp: card.temperature,
        hum: card.humidity,
        gasRaw: row.gas_raw ?? null,
        statusLabel: row.status ? row.status.toUpperCase() : card.aqi_status,
      });
    }

    // Only columns that exist on public.sensor_data (no created_at in default schema).
    const { data: rows, error: rowsErr } = await supabase
      .from(TABLE_SENSOR)
      .select("id, gas_raw, gas_delta, temperature, humidity, status")
      .order("id", { ascending: false })
      .limit(120);

    setLoading(false);

    if (rowsErr) {
      setError(rowsErr.message);
      if (import.meta.env.DEV) {
        console.warn("[Environment] series:", rowsErr.message);
      }
      return;
    }

    if (rows?.length) {
      const chronological = [...rows].reverse();
      setSeries(
        chronological.map((r) => {
          const row = r as Record<string, unknown>;
          const id = Number(row.id ?? 0);
          return {
            t: `#${id}`,
            air: gasToAirIndex(
              (row.gas_raw as number | null | undefined) ??
                (row.gas_delta as number | null | undefined)
            ),
          };
        })
      );
    } else {
      setSeries([]);
    }
  }, [supabaseConfigured]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!supabaseConfigured) return;

    const ch = supabase
      .channel("env-sensor-page")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: TABLE_SENSOR },
        (payload) => {
          const row = coerceSensorRow(payload.new);
          const card = sensorRowToEnvCard(row);
          setEnv({
            air: card.aqi,
            temp: card.temperature,
            hum: card.humidity,
            gasRaw: row.gas_raw ?? null,
            statusLabel: row.status
              ? row.status.toUpperCase()
              : card.aqi_status,
          });
          setSeries((prev) => [
            ...prev.slice(-119),
            {
              t: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              air: card.aqi,
            },
          ]);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(ch);
    };
  }, [supabaseConfigured]);

  const aqiGlow =
    env.air <= 50
      ? "var(--accent-green)"
      : env.air <= 100
        ? "var(--accent-amber)"
        : "var(--accent-red)";

  const legend = [
    { range: "0–50", label: "Good", c: "var(--accent-green)" },
    { range: "51–100", label: "Moderate", c: "var(--accent-amber)" },
    { range: "101–150", label: "Unhealthy", c: "var(--accent-amber)" },
    { range: "151+", label: "Hazardous", c: "var(--accent-red)" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
            CAMPUS ENVIRONMENT
          </h1>
          <p className="font-body mt-1 text-[var(--text-primary)]">
            Live readings from{" "}
            <span className="font-data text-[var(--accent-cyan)]">{TABLE_SENSOR}</span>{" "}
            (ESP32). Gas index is derived from raw gas for display.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading || !supabaseConfigured}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[var(--border-dim)] bg-[var(--surface-elevated)] px-3 py-2 font-heading text-xs tracking-widest text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)] disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          REFRESH
        </button>
      </div>
      {error && (
        <p className="rounded-lg border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10 px-3 py-2 font-body text-sm text-[var(--accent-amber)]">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <SensorCard className="lg:col-span-2">
          <p className="font-heading text-xs tracking-widest text-[var(--text-muted)]">
            GAS / AIR INDEX
          </p>
          <p
            className="font-data mt-2 text-[clamp(3rem,12vw,6rem)] font-semibold leading-none"
            style={{
              color: aqiGlow,
              textShadow: `0 0 40px ${aqiGlow}55`,
            }}
          >
            {Math.round(aqiUp)}
          </p>
          <p className="font-heading mt-2 text-sm tracking-[0.2em]" style={{ color: aqiGlow }}>
            {env.statusLabel.toUpperCase()}
          </p>
          {env.gasRaw != null && (
            <p className="font-data mt-1 text-xs text-[var(--text-muted)]">
              gas_raw: {env.gasRaw}
            </p>
          )}
        </SensorCard>
        <div className="grid gap-4">
          <SensorCard>
            <p className="font-heading text-[10px] text-[var(--text-muted)]">
              TEMPERATURE
            </p>
            <p className="font-data mt-2 text-3xl text-[var(--accent-cyan)]">
              {tempUp.toFixed(1)}°C
            </p>
          </SensorCard>
          <SensorCard>
            <p className="font-heading text-[10px] text-[var(--text-muted)]">
              HUMIDITY
            </p>
            <p className="font-data mt-2 text-3xl text-[var(--accent-cyan)]">
              {Math.round(humUp)}%
            </p>
          </SensorCard>
        </div>
      </div>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
          Gas index — recent samples
        </h3>
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series}>
              <XAxis
                dataKey="t"
                tick={{ fill: "#5a7090", fontSize: 9 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <Tooltip
                contentStyle={{
                  background: "#0d1525",
                  border: "1px solid rgba(0,255,209,0.15)",
                  borderRadius: 8,
                }}
              />
              <Line
                type="monotone"
                dataKey="air"
                stroke="var(--accent-cyan)"
                strokeWidth={2}
                dot={false}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SensorCard>

      <SensorCard>
        <h3 className="font-heading text-xs uppercase tracking-widest text-[var(--text-muted)]">
          Index guide (display scale)
        </h3>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {legend.map((l) => (
            <div
              key={l.range}
              className="flex items-center justify-between rounded-lg border border-[var(--border-dim)] px-3 py-2 font-data text-xs"
            >
              <span style={{ color: l.c }}>{l.label}</span>
              <span className="text-[var(--text-muted)]">{l.range}</span>
            </div>
          ))}
        </div>
        <p className="font-data mt-4 text-[10px] text-[var(--text-muted)]">
          Data sourced from ESP32 → {TABLE_SENSOR}
        </p>
      </SensorCard>
    </div>
  );
}
