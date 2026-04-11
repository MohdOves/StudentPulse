-- StudentPulse schema: profiles + 4 data tables + RLS + Realtime

-- Extensions (Supabase usually has these)
create extension if not exists "pgcrypto";

-- ── Profiles (signup metadata) ─────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  roll_number text not null default '',
  branch text not null default '',
  year text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- ── TABLE 1: nutrition_logs ────────────────────────────────────────────────
create table public.nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  image_url text,
  food_items jsonb not null default '[]'::jsonb,
  total_calories double precision not null default 0,
  total_protein_g double precision not null default 0,
  total_carbs_g double precision not null default 0,
  total_fat_g double precision not null default 0,
  logged_at timestamptz not null default now()
);

alter table public.nutrition_logs enable row level security;

create policy "nutrition_logs_all_own"
  on public.nutrition_logs for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create index nutrition_logs_student_logged_idx
  on public.nutrition_logs (student_id, logged_at desc);

-- ── TABLE 2: environment_logs (global read) ────────────────────────────────
create table public.environment_logs (
  id uuid primary key default gen_random_uuid(),
  device_id text not null,
  aqi int not null,
  temperature double precision not null,
  humidity double precision not null,
  aqi_status text not null,
  recorded_at timestamptz not null default now()
);

alter table public.environment_logs enable row level security;

create policy "environment_logs_select_public"
  on public.environment_logs for select
  using (true);

create index environment_logs_recorded_idx on public.environment_logs (recorded_at desc);

-- ── TABLE 3: stress_records ────────────────────────────────────────────────
create table public.stress_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  subject text not null,
  marks_obtained double precision not null,
  total_marks double precision not null,
  hours_studied double precision not null,
  attendance_percent double precision not null,
  stress_score double precision not null,
  stress_level text not null,
  recorded_at timestamptz not null default now()
);

alter table public.stress_records enable row level security;

create policy "stress_records_all_own"
  on public.stress_records for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create index stress_records_student_recorded_idx
  on public.stress_records (student_id, recorded_at desc);

-- ── TABLE 4: activity_logs ─────────────────────────────────────────────────
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  activity_type text not null,
  duration_minutes int not null default 0,
  steps int not null default 0,
  calories_burned double precision not null default 0,
  recorded_at timestamptz not null default now()
);

alter table public.activity_logs enable row level security;

create policy "activity_logs_all_own"
  on public.activity_logs for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create index activity_logs_student_recorded_idx
  on public.activity_logs (student_id, recorded_at desc);

-- Realtime: environment updates for live AQI
alter publication supabase_realtime add table public.environment_logs;
