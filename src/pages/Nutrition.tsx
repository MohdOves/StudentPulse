import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useCountUp } from "../hooks/useCountUp";
import { SensorCard } from "../components/SensorCard";
import { supabase, supabaseConfigured } from "../lib/supabase";
import {
  mapFoodRowToMeal,
  type FoodRow,
  type MealShape,
} from "../lib/sensorFoodMappers";
import { TABLE_FOOD } from "../lib/tables";

const order = ["breakfast", "lunch", "dinner", "snack"] as const;

function inferMealSlot(loggedAt: string): (typeof order)[number] {
  const h = new Date(loggedAt).getHours();
  if (h < 11) return "breakfast";
  if (h < 16) return "lunch";
  if (h < 21) return "dinner";
  return "snack";
}

export function NutritionPage() {
  const [meals, setMeals] = useState<MealShape[]>([]);
  const [totals, setTotals] = useState({
    cal: 0,
    p: 0,
    c: 0,
    f: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goal = 2200;
  const calUp = useCountUp(totals.cal, 800, 0);

  const load = useCallback(async () => {
    if (!supabaseConfigured) {
      setMeals([]);
      setTotals({ cal: 0, p: 0, c: 0, f: 0 });
      setError("Add VITE_SUPABASE_URL and anon key in .env");
      return;
    }
    setError(null);
    setLoading(true);
    const { data, error: qErr } = await supabase
      .from(TABLE_FOOD)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(80);

    setLoading(false);

    if (qErr) {
      setMeals([]);
      setTotals({ cal: 0, p: 0, c: 0, f: 0 });
      setError(qErr.message);
      return;
    }

    if (!data?.length) {
      setMeals([]);
      setTotals({ cal: 0, p: 0, c: 0, f: 0 });
      return;
    }

    const mapped = (data as FoodRow[]).map((row) => {
      const m = mapFoodRowToMeal(row);
      return { ...m, meal_type: inferMealSlot(m.logged_at) };
    });
    setMeals(mapped);
    const cal = mapped.reduce((s, m) => s + m.total_calories, 0);
    const p = mapped.reduce((s, m) => s + m.total_protein_g, 0);
    const c = mapped.reduce((s, m) => s + m.total_carbs_g, 0);
    const f = mapped.reduce((s, m) => s + m.total_fat_g, 0);
    setTotals({ cal, p, c, f });
  }, [supabaseConfigured]);

  useEffect(() => {
    void load();
  }, [load]);

  const bySlot: Record<string, MealShape[]> = {};
  for (const m of meals) {
    const k = m.meal_type;
    if (!bySlot[k]) bySlot[k] = [];
    bySlot[k].push(m);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-sm font-semibold tracking-[0.25em] text-[var(--text-muted)]">
            NUTRITION LOG
          </h1>
          <p className="font-body mt-1 text-[var(--text-primary)]">
            Scans from{" "}
            <span className="font-data text-[var(--accent-cyan)]">{TABLE_FOOD}</span> in
            Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading || !supabaseConfigured}
          className="font-heading inline-flex items-center gap-2 rounded-lg border border-[var(--border-dim)] px-4 py-2 text-xs font-semibold tracking-widest text-[var(--accent-cyan)] transition hover:border-[var(--border-glow)] disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          REFRESH
        </button>
      </div>

      {error && (
        <p className="font-data text-xs text-[var(--accent-amber)]">{error}</p>
      )}

      <SensorCard>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <p className="font-data text-[10px] text-[var(--text-muted)]">
              Calories (loaded)
            </p>
            <p className="font-data text-2xl text-[var(--accent-cyan)]">
              {Math.round(calUp)} / {goal}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgba(90,112,144,0.25)]">
              <div
                className="h-full rounded-full bg-[var(--accent-cyan)]"
                style={{ width: `${Math.min(100, (totals.cal / goal) * 100)}%` }}
              />
            </div>
          </div>
          {[
            { k: "Protein", v: totals.p, u: "g", c: "var(--accent-cyan)" },
            { k: "Carbs", v: totals.c, u: "g", c: "var(--accent-amber)" },
            { k: "Fat", v: totals.f, u: "g", c: "var(--accent-red)" },
          ].map((x) => (
            <div key={x.k}>
              <p className="font-data text-[10px] text-[var(--text-muted)]">
                {x.k}
              </p>
              <p className="font-data text-xl" style={{ color: x.c }}>
                {x.v.toFixed(0)}
                {x.u}
              </p>
            </div>
          ))}
        </div>
      </SensorCard>

      <div className="relative space-y-10 border-l border-[var(--border-dim)] pl-6">
        {order.map((slot) => (
          <div key={slot} className="relative">
            <span className="absolute -left-[29px] top-0 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-dim)] bg-[var(--bg-card)] font-heading text-[9px] uppercase tracking-wider text-[var(--accent-cyan)]">
              {slot[0]}
            </span>
            <h2 className="font-heading text-xs font-bold tracking-[0.2em] text-[var(--text-muted)]">
              {slot}
            </h2>
            <div className="mt-3 space-y-3">
              {(bySlot[slot] ?? []).length === 0 && (
                <p className="font-data text-xs text-[var(--text-muted)]">
                  No entries.
                </p>
              )}
              {(bySlot[slot] ?? []).map((m) => (
                <SensorCard key={m.id} className="!p-4">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <img
                      src={m.image_url || "https://placehold.co/320x200?text=Meal"}
                      alt=""
                      className="h-32 w-full rounded-lg object-cover sm:h-28 sm:w-40"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded bg-[rgba(0,255,209,0.1)] px-2 py-0.5 font-data text-[10px] text-[var(--accent-cyan)]">
                          P {m.total_protein_g.toFixed(0)}g
                        </span>
                        <span className="rounded bg-[rgba(255,184,0,0.1)] px-2 py-0.5 font-data text-[10px] text-[var(--accent-amber)]">
                          C {m.total_carbs_g.toFixed(0)}g
                        </span>
                        <span className="rounded bg-[rgba(255,69,96,0.1)] px-2 py-0.5 font-data text-[10px] text-[var(--accent-red)]">
                          F {m.total_fat_g.toFixed(0)}g
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1 font-data text-xs text-[var(--text-primary)]">
                        {m.food_items.map((item, idx) => (
                          <li
                            key={`${m.id}-${idx}-${item.name}`}
                            className="flex justify-between gap-2"
                          >
                            <span>{item.name}</span>
                            <span className="text-[var(--text-muted)]">
                              {item.weight_grams}g · {item.calories} kcal
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="font-data mt-2 text-sm text-[var(--accent-cyan)]">
                        {Math.round(m.total_calories)} kcal
                      </p>
                      <p className="font-data mt-1 text-[10px] text-[var(--text-muted)]">
                        {new Date(m.logged_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </SensorCard>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
