/** Map raw gas reading to a 0–200 scale for sparklines / pseudo-AQI display. */
export function gasToAirIndex(gasRaw: number | null | undefined): number {
  const g = Number(gasRaw);
  if (!Number.isFinite(g) || g < 0) return 0;
  return Math.min(200, Math.round(g / 25));
}

export function airIndexLabel(index: number): "Good" | "Moderate" | "Unhealthy" | "Hazardous" {
  if (index <= 50) return "Good";
  if (index <= 100) return "Moderate";
  if (index <= 150) return "Unhealthy";
  return "Hazardous";
}

export type SensorRow = {
  id: number;
  temperature: number;
  humidity: number | null;
  gas_raw: number | null;
  gas_delta: number | null;
  status: string | null;
  created_at?: string | null;
};

/** Coerce PostgREST / bigint JSON into numbers for cards + realtime. */
export function coerceSensorRow(row: unknown): SensorRow {
  const r = row as Record<string, unknown>;
  const num = (v: unknown): number | null => {
    if (v == null || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  return {
    id: Number(r.id),
    temperature: Number(r.temperature),
    humidity: num(r.humidity),
    gas_raw: num(r.gas_raw),
    gas_delta: num(r.gas_delta),
    status: r.status == null ? null : String(r.status),
    created_at:
      r.created_at == null ? undefined : String(r.created_at),
  };
}

/** Shape used by dashboard env card (AQI slot shows air index from gas). */
export function sensorRowToEnvCard(row: SensorRow) {
  const gas = row.gas_raw ?? row.gas_delta ?? 0;
  const aqi = gasToAirIndex(gas);
  const aqi_status = airIndexLabel(aqi);
  const recorded_at = row.created_at ?? new Date().toISOString();
  return {
    aqi,
    temperature: row.temperature,
    humidity: row.humidity ?? 0,
    aqi_status,
    device_id: "ESP32",
    recorded_at,
  };
}

/** Matches public `food-table` in Supabase (`items` is JSON text). */
export type FoodRow = {
  id: number;
  created_at: string;
  image_name: string | null;
  image_url: string | null;
  status: string | null;
  image: string | null;
  items: string | null;
  total_grams: number | null;
  total_calories: number | null;
  /** Column names match `public.food-table` in Supabase. */
  proteins?: number | null;
  carbohydrates?: number | null;
  fats?: number | null;
};

export type MealShape = {
  id: string;
  meal_type: string;
  image_url: string;
  food_items: Array<{
    name: string;
    weight_grams: number;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }>;
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  logged_at: string;
};

type ParsedLine = MealShape["food_items"][number];

function parseItemsColumn(raw: string | null | undefined): ParsedLine[] {
  if (raw == null || !String(raw).trim()) return [];
  try {
    const parsed = JSON.parse(String(raw)) as unknown;
    let arr: unknown[] = [];
    if (Array.isArray(parsed)) {
      arr = parsed;
    } else if (
      parsed &&
      typeof parsed === "object" &&
      Array.isArray((parsed as { items?: unknown[] }).items)
    ) {
      arr = (parsed as { items: unknown[] }).items;
    }
    return arr.map((it): ParsedLine => {
      const o = it as Record<string, unknown>;
      const name = String(o.food ?? o.name ?? "Item");
      const weight_grams = Number(
        o.quantity_grams ?? o.weight_grams ?? o.grams ?? 0
      );
      const calories = Number(o.calories ?? o.kcal ?? 0);
      return {
        name,
        weight_grams: Number.isFinite(weight_grams) ? weight_grams : 0,
        calories: Number.isFinite(calories) ? calories : 0,
        protein_g: Number(o.protein_g ?? 0) || 0,
        carbs_g: Number(o.carbs_g ?? 0) || 0,
        fat_g: Number(o.fat_g ?? 0) || 0,
      };
    });
  } catch {
    return [];
  }
}

export function mapFoodRowToMeal(row: FoodRow): MealShape {
  const label =
    (row.image_name && row.image_name.replace(/\.[^.]+$/, "")) || "Meal scan";
  const grams = Number(row.total_grams ?? 0);
  const cal = Number(row.total_calories ?? 0);

  let url =
    (row.image_url && row.image_url.trim()) ||
    (row.image && row.image.trim()) ||
    (row.image_name ? `/${row.image_name}` : "") ||
    "";
  if (row.image?.startsWith("data:")) {
    url = row.image;
  }

  let food_items = parseItemsColumn(row.items);
  if (food_items.length === 0) {
    food_items = [
      {
        name: label,
        weight_grams: grams,
        calories: cal,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
      },
    ];
  }

  const sumCal = food_items.reduce((s, f) => s + f.calories, 0);
  const sumP = food_items.reduce((s, f) => s + f.protein_g, 0);
  const sumC = food_items.reduce((s, f) => s + f.carbs_g, 0);
  const sumF = food_items.reduce((s, f) => s + f.fat_g, 0);

  const rowP = Number(row.proteins ?? 0) || 0;
  const rowC = Number(row.carbohydrates ?? 0) || 0;
  const rowF = Number(row.fats ?? 0) || 0;

  const total_calories = cal > 0 ? cal : sumCal;
  const total_protein_g = sumP > 0 ? sumP : rowP;
  const total_carbs_g = sumC > 0 ? sumC : rowC;
  const total_fat_g = sumF > 0 ? sumF : rowF;

  return {
    id: String(row.id),
    meal_type: "lunch",
    image_url: url,
    food_items,
    total_calories,
    total_protein_g,
    total_carbs_g,
    total_fat_g,
    logged_at: row.created_at,
  };
}
