-- ELUNTRA: Professional student portfolios + event engagement.
-- Additive and safe to run more than once. Review and back up the connected
-- Supabase project before applying. Existing profile and event rows are kept.

alter table public.profiles
  add column if not exists headline text,
  add column if not exists linkedin_url text,
  add column if not exists github_url text,
  add column if not exists portfolio_url text,
  add column if not exists experience jsonb not null default '[]'::jsonb,
  add column if not exists certifications jsonb not null default '[]'::jsonb,
  add column if not exists achievements jsonb not null default '[]'::jsonb;

-- Ensure the existing course/about fields used by the profile wizard are present.
alter table public.profiles
  add column if not exists course text,
  add column if not exists bio text;

create table if not exists public.event_bookmarks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.campus_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint event_bookmarks_event_user_unique unique (event_id, user_id)
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.campus_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'interested' check (status in ('interested')),
  created_at timestamptz not null default now(),
  constraint event_registrations_event_user_unique unique (event_id, user_id)
);

create index if not exists event_bookmarks_user_id_idx
  on public.event_bookmarks(user_id);
create index if not exists event_registrations_user_id_idx
  on public.event_registrations(user_id);
create index if not exists event_registrations_event_id_idx
  on public.event_registrations(event_id);

alter table public.event_bookmarks enable row level security;
alter table public.event_registrations enable row level security;

grant select, insert, delete on public.event_bookmarks to authenticated;
grant select, insert, delete on public.event_registrations to authenticated;

drop policy if exists "Users manage their own event bookmarks" on public.event_bookmarks;
create policy "Users manage their own event bookmarks"
  on public.event_bookmarks
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Users manage their own event interest" on public.event_registrations;
create policy "Users manage their own event interest"
  on public.event_registrations
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and status = 'interested'
  );

notify pgrst, 'reload schema';
