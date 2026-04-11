import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-ingest-key",
};

function aqiStatus(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy";
  return "Hazardous";
}

function estimateCaloriesBurned(
  activityType: string,
  durationMinutes: number,
  steps: number
): number {
  const base = durationMinutes * 6.2 + steps * 0.035;
  const mult =
    activityType === "running"
      ? 1.15
      : activityType === "gym"
        ? 1.1
        : activityType === "walking"
          ? 1.0
          : 0.85;
  return Math.round(base * mult);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const secret = Deno.env.get("INGEST_SECRET");
  const key = req.headers.get("x-ingest-key");
  if (secret && key !== secret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const device_id = String(body.device_id ?? "");
    const timestamp = String(body.timestamp ?? new Date().toISOString());
    const aqi = Number(body.aqi);
    const temperature = Number(body.temperature);
    const humidity = Number(body.humidity);
    const student_id = String(body.student_id ?? "");
    const activity = body.activity ?? {};

    if (!device_id || Number.isNaN(aqi)) {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const status = aqiStatus(aqi);

    const { error: envErr } = await supabase.from("environment_logs").insert({
      device_id,
      aqi: Math.round(aqi),
      temperature,
      humidity,
      aqi_status: status,
      recorded_at: timestamp,
    });

    if (envErr) throw envErr;

    if (student_id && activity.type) {
      const activity_type = String(activity.type);
      const duration_minutes = Math.max(
        0,
        Math.round(Number(activity.duration_minutes ?? 0))
      );
      const steps = Math.max(0, Math.round(Number(activity.steps ?? 0)));
      const calories_burned = estimateCaloriesBurned(
        activity_type,
        duration_minutes,
        steps
      );

      const { error: actErr } = await supabase.from("activity_logs").insert({
        student_id,
        activity_type,
        duration_minutes,
        steps,
        calories_burned,
        recorded_at: timestamp,
      });

      if (actErr) throw actErr;
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
