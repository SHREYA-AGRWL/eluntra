-- SkillSync Phase 2: profile enrichment and institution requests.
-- Review and apply to the TEST Supabase project first. Do not run on production without approval.

alter table public.profiles
  add column if not exists course text,
  add column if not exists bio text;

create table if not exists public.institution_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  institution_name text not null,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected'))
);

alter table public.institution_requests enable row level security;

drop policy if exists "Users can submit institution requests" on public.institution_requests;
create policy "Users can submit institution requests"
  on public.institution_requests for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can view their institution requests" on public.institution_requests;
create policy "Users can view their institution requests"
  on public.institution_requests for select
  to authenticated
  using (auth.uid() = user_id);
