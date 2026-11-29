alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz;

insert into public.profiles (id, full_name, onboarding_completed_at)
select
  users.id,
  nullif(users.raw_user_meta_data ->> 'full_name', ''),
  now()
from auth.users as users
on conflict (id) do update
set onboarding_completed_at = coalesce(
  public.profiles.onboarding_completed_at,
  excluded.onboarding_completed_at
);

grant update (onboarding_completed_at) on public.profiles to authenticated;
