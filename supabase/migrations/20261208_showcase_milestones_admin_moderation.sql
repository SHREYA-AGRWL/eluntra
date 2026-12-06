-- ELUNTRA Showcase milestones, reports and admin moderation.
-- Additive migration. Review the connected project and take a backup first.

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '' check (char_length(description) <= 500),
  target_date date,
  created_at timestamptz not null default now()
);
create index if not exists project_milestones_project_date_idx
  on public.project_milestones(project_id, created_at desc);
alter table public.project_milestones enable row level security;
grant select, insert, update, delete on public.project_milestones to authenticated;

drop policy if exists "Verified users view project milestones" on public.project_milestones;
create policy "Verified users view project milestones" on public.project_milestones
for select to authenticated using (
  exists (select 1 from public.student_verifications sv where sv.user_id = auth.uid() and sv.status = 'approved')
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);
drop policy if exists "Project teams create milestones" on public.project_milestones;
create policy "Project teams create milestones" on public.project_milestones
for insert to authenticated with check (
  created_by = auth.uid() and public.eluntra_can_manage_project(project_id)
);
drop policy if exists "Project teams update milestones" on public.project_milestones;
create policy "Project teams update milestones" on public.project_milestones
for update to authenticated using (public.eluntra_can_manage_project(project_id))
with check (public.eluntra_can_manage_project(project_id));
drop policy if exists "Project teams or admins delete milestones" on public.project_milestones;
create policy "Project teams or admins delete milestones" on public.project_milestones
for delete to authenticated using (
  public.eluntra_can_manage_project(project_id)
  or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('project_update','campus_event')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 2 and 500),
  details text,
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists content_reports_status_created_idx
  on public.content_reports(status, created_at desc);
alter table public.content_reports enable row level security;
grant select, insert, update on public.content_reports to authenticated;

drop policy if exists "Verified students submit reports" on public.content_reports;
create policy "Verified students submit reports" on public.content_reports
for insert to authenticated with check (
  reporter_id = auth.uid() and exists (
    select 1 from public.student_verifications sv where sv.user_id = auth.uid() and sv.status = 'approved'
  )
);
drop policy if exists "Admins review reports" on public.content_reports;
create policy "Admins review reports" on public.content_reports
for select to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');
drop policy if exists "Admins update reports" on public.content_reports;
create policy "Admins update reports" on public.content_reports
for update to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

notify pgrst, 'reload schema';
