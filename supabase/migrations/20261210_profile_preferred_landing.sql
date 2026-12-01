alter table public.profiles
  add column if not exists preferred_landing text
    check (preferred_landing in ('author', 'hire', 'explore'));

grant update (preferred_landing) on public.profiles to authenticated;
