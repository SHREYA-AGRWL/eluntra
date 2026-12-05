-- ELUNTRA: Project & Startup Showcase tables, reactions, comments and image storage.
-- Run after the existing Projects Hub migration.

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  content text not null check (char_length(content) between 5 and 5000),
  images text[] not null default '{}',
  update_type text not null default 'progress'
    check (update_type in ('progress','milestone','launch','achievement','challenge')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_update_comments (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.project_updates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.project_update_comments(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.project_update_reactions (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.project_updates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null default 'like'
    check (reaction in ('like','celebrate','support','insightful')),
  created_at timestamptz not null default now(),
  unique (update_id, user_id)
);

create or replace function public.eluntra_can_manage_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = p_project_id
      and (
        p.owner_id = auth.uid()
        or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
        or exists (
          select 1 from public.project_applications pa
          where pa.project_id = p.id
            and pa.applicant_id = auth.uid()
            and pa.status = 'accepted'
        )
      )
  );
$$;

revoke all on function public.eluntra_can_manage_project(uuid) from public;
grant execute on function public.eluntra_can_manage_project(uuid) to authenticated;

create index if not exists project_updates_project_idx
on public.project_updates(project_id, created_at desc);
create index if not exists project_comments_update_idx
on public.project_update_comments(update_id, created_at);
create index if not exists project_reactions_update_idx
on public.project_update_reactions(update_id);

alter table public.project_updates enable row level security;
alter table public.project_update_comments enable row level security;
alter table public.project_update_reactions enable row level security;

grant select, insert, update, delete on public.project_updates to authenticated;
grant select, insert, delete on public.project_update_comments to authenticated;
grant select, insert, delete on public.project_update_reactions to authenticated;

drop policy if exists "View project updates" on public.project_updates;
create policy "View project updates" on public.project_updates
for select to authenticated
using (
  public.eluntra_can_manage_project(project_id)
  or exists (
    select 1 from public.student_verifications sv
    where sv.user_id = auth.uid() and sv.status = 'approved'
  )
);

drop policy if exists "Team can publish project updates" on public.project_updates;
create policy "Team can publish project updates" on public.project_updates
for insert to authenticated
with check (author_id = auth.uid() and public.eluntra_can_manage_project(project_id));

drop policy if exists "Authors can edit project updates" on public.project_updates;
create policy "Authors can edit project updates" on public.project_updates
for update to authenticated
using (author_id = auth.uid())
with check (author_id = auth.uid() and public.eluntra_can_manage_project(project_id));

drop policy if exists "Team can delete project updates" on public.project_updates;
create policy "Team can delete project updates" on public.project_updates
for delete to authenticated
using (author_id = auth.uid() or public.eluntra_can_manage_project(project_id));

drop policy if exists "View project update comments" on public.project_update_comments;
create policy "View project update comments" on public.project_update_comments
for select to authenticated
using (
  exists (
    select 1 from public.project_updates u
    where u.id = update_id
      and (
        public.eluntra_can_manage_project(u.project_id)
        or exists (
          select 1 from public.student_verifications sv
          where sv.user_id = auth.uid() and sv.status = 'approved'
        )
      )
  )
);

drop policy if exists "Verified users can comment" on public.project_update_comments;
create policy "Verified users can comment" on public.project_update_comments
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.student_verifications sv
    where sv.user_id = auth.uid() and sv.status = 'approved'
  )
  and (
    parent_id is null
    or exists (
      select 1 from public.project_update_comments parent
      where parent.id = parent_id and parent.update_id = update_id
    )
  )
);

drop policy if exists "Authors can delete comments" on public.project_update_comments;
create policy "Authors can delete comments" on public.project_update_comments
for delete to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.project_updates u
    where u.id = update_id and public.eluntra_can_manage_project(u.project_id)
  )
);

drop policy if exists "View project reactions" on public.project_update_reactions;
create policy "View project reactions" on public.project_update_reactions
for select to authenticated
using (exists (select 1 from public.project_updates u where u.id = update_id));

drop policy if exists "Verified users can react" on public.project_update_reactions;
create policy "Verified users can react" on public.project_update_reactions
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.student_verifications sv
    where sv.user_id = auth.uid() and sv.status = 'approved'
  )
);

drop policy if exists "Users can remove their reactions" on public.project_update_reactions;
create policy "Users can remove their reactions" on public.project_update_reactions
for delete to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('project-showcase', 'project-showcase', true)
on conflict (id) do nothing;

drop policy if exists "Public can view showcase images" on storage.objects;
create policy "Public can view showcase images" on storage.objects
for select using (bucket_id = 'project-showcase');

drop policy if exists "Project teams can upload showcase images" on storage.objects;
create policy "Project teams can upload showcase images" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'project-showcase'
  and public.eluntra_can_manage_project((storage.foldername(name))[1]::uuid)
);

drop policy if exists "Project teams can delete showcase images" on storage.objects;
create policy "Project teams can delete showcase images" on storage.objects
for delete to authenticated
using (
  bucket_id = 'project-showcase'
  and public.eluntra_can_manage_project((storage.foldername(name))[1]::uuid)
);

notify pgrst, 'reload schema';
