-- Create a profile row whenever a new auth user is created (works even when email
-- confirmation is on and the browser has no session yet — avoids RLS failures on signup).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, roll_number, branch, year)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'roll_number', ''),
    coalesce(new.raw_user_meta_data->>'branch', ''),
    coalesce(new.raw_user_meta_data->>'year', '')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    roll_number = excluded.roll_number,
    branch = excluded.branch,
    year = excluded.year,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
