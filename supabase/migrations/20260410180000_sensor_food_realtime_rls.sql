-- Public read RLS for ESP32 / food pipeline.
-- Table name includes a hyphen → quoted identifier "food-table".
-- Add realtime: Database → Replication → sensor_data, or:
--   alter publication supabase_realtime add table public.sensor_data;

alter table public.sensor_data enable row level security;

drop policy if exists "sensor_data_select_public" on public.sensor_data;
create policy "sensor_data_select_public"
  on public.sensor_data for select
  using (true);

alter table public."food-table" enable row level security;

drop policy if exists "food-table_select_public" on public."food-table";
drop policy if exists "food_table_select_public" on public."food-table";
create policy "food-table_select_public"
  on public."food-table" for select
  using (true);
