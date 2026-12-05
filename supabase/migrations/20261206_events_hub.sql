-- ELUNTRA: Hackathons & Events
-- Safe to run more than once in the Supabase SQL Editor.

create table if not exists public.campus_events (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  type text not null default 'Hackathon'
    check (type in ('Hackathon','Event','Workshop','Competition')),
  title text not null check (char_length(title) between 3 and 120),
  organizer text,
  description text not null check (char_length(description) between 10 and 3000),
  start_date date not null,
  end_date date,
  registration_deadline date,
  location text,
  mode text not null default 'Online'
    check (mode in ('Online','Offline','Hybrid')),
  registration_url text,
  created_at timestamptz not null default now(),
  constraint campus_events_dates_check
    check (end_date is null or end_date >= start_date)
);

create index if not exists campus_events_start_date_idx
on public.campus_events(start_date);

alter table public.campus_events enable row level security;
grant select, insert, update, delete on public.campus_events to authenticated;

drop policy if exists "Verified students can view campus events" on public.campus_events;
drop policy if exists "Verified students can publish campus events" on public.campus_events;
drop policy if exists "Event owners and admins can update events" on public.campus_events;
drop policy if exists "Event owners and admins can delete events" on public.campus_events;

create policy "Verified students can view campus events"
on public.campus_events
for select to authenticated
using (
  created_by = auth.uid()
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  or exists (
    select 1 from public.student_verifications sv
    where sv.user_id = auth.uid() and sv.status = 'approved'
  )
);

create policy "Verified students can publish campus events"
on public.campus_events
for insert to authenticated
with check (
  created_by = auth.uid()
  and (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    or exists (
      select 1 from public.student_verifications sv
      where sv.user_id = auth.uid() and sv.status = 'approved'
    )
  )
);

create policy "Event owners and admins can update events"
on public.campus_events
for update to authenticated
using (
  created_by = auth.uid()
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
)
with check (
  created_by = auth.uid()
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

create policy "Event owners and admins can delete events"
on public.campus_events
for delete to authenticated
using (
  created_by = auth.uid()
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

notify pgrst, 'reload schema';
