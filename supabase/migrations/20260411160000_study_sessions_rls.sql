-- Optional: enable RLS on study_sessions with public read + insert for anon (same pattern as sensor/food).
-- Skip if you keep RLS disabled on this table.

alter table public.study_sessions enable row level security;

drop policy if exists "study_sessions_select_public" on public.study_sessions;
create policy "study_sessions_select_public"
  on public.study_sessions for select
  using (true);

drop policy if exists "study_sessions_insert_public" on public.study_sessions;
create policy "study_sessions_insert_public"
  on public.study_sessions for insert
  with check (true);
