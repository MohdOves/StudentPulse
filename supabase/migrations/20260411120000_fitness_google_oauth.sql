-- Stores Google OAuth refresh token per Supabase user (used only by Edge Function + service role).

create table public.fitness_google_oauth (
  student_id uuid primary key references auth.users (id) on delete cascade,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);

alter table public.fitness_google_oauth enable row level security;

-- No policies: block direct browser/PostgREST access. Service role (Edge Function) bypasses RLS.

comment on table public.fitness_google_oauth is 'Google Fit OAuth refresh tokens; read/write via google-fit Edge Function only.';
