import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-ingest-key",
};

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
    const student_id = String(body.student_id ?? "");
    const meal_type = String(body.meal_type ?? "snack").toLowerCase();
    const timestamp = String(body.timestamp ?? new Date().toISOString());
    const image_url = body.image_url != null ? String(body.image_url) : null;
    const food_items = Array.isArray(body.food_items) ? body.food_items : [];
    const total_calories = Number(body.total_calories ?? 0);
    const total_protein_g = Number(body.total_protein_g ?? 0);
    const total_carbs_g = Number(body.total_carbs_g ?? 0);
    const total_fat_g = Number(body.total_fat_g ?? 0);

    const allowed = ["breakfast", "lunch", "dinner", "snack"];
    const mt = allowed.includes(meal_type) ? meal_type : "snack";

    if (!student_id) {
      return new Response(JSON.stringify({ error: "student_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { error } = await supabase.from("nutrition_logs").insert({
      student_id,
      meal_type: mt,
      image_url,
      food_items,
      total_calories,
      total_protein_g,
      total_carbs_g,
      total_fat_g,
      logged_at: timestamp,
    });

    if (error) throw error;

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
