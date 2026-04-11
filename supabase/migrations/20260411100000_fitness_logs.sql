-- Google Fit / wearable sync: distance, steps, calories, active time per user.

create table public.fitness_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  distance_km double precision not null default 0,
  steps int not null default 0,
  calories_burned double precision not null default 0,
  active_minutes int not null default 0,
  source text not null default 'google_fit',
  external_id text null,
  raw jsonb null,
  created_at timestamptz not null default now()
);

create unique index fitness_logs_student_external_uidx
  on public.fitness_logs (student_id, external_id)
  where external_id is not null;

create index fitness_logs_student_recorded_idx
  on public.fitness_logs (student_id, recorded_at desc);

alter table public.fitness_logs enable row level security;

create policy "fitness_logs_own"
  on public.fitness_logs for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

comment on table public.fitness_logs is 'Wearable data (e.g. Google Fit): km, steps, kcal, active minutes. Sync with external_id to avoid duplicates.';
