-- SkillSync Projects Hub
-- Apply ONLY to the TEST Supabase project after reviewing the existing schema.

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 90),
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 10 AND 180),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 30 AND 8000),
  category TEXT NOT NULL DEFAULT 'Other',
  timeline TEXT NOT NULL DEFAULT 'Flexible',
  mode TEXT NOT NULL DEFAULT 'Remote',
  status TEXT NOT NULL DEFAULT 'recruiting' CHECK (status IN ('recruiting', 'in_progress', 'completed', 'paused', 'cancelled')),
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL CHECK (char_length(role_title) BETWEEN 2 AND 100),
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  spots_total INTEGER NOT NULL DEFAULT 1 CHECK (spots_total BETWEEN 1 AND 20),
  spots_filled INTEGER NOT NULL DEFAULT 0 CHECK (spots_filled >= 0 AND spots_filled <= spots_total),
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.project_roles(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pitch TEXT NOT NULL CHECK (char_length(pitch) BETWEEN 20 AND 1200),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  CONSTRAINT project_applications_role_applicant_unique UNIQUE (role_id, applicant_id)
);

CREATE TABLE IF NOT EXISTS public.project_bookmarks (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, project_id)
);

CREATE INDEX IF NOT EXISTS projects_owner_created_idx ON public.projects(owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS projects_status_category_idx ON public.projects(status, category);
CREATE INDEX IF NOT EXISTS project_roles_project_idx ON public.project_roles(project_id);
CREATE INDEX IF NOT EXISTS project_applications_project_idx ON public.project_applications(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS project_applications_applicant_idx ON public.project_applications(applicant_id, created_at DESC);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_bookmarks ENABLE ROW LEVEL SECURITY;

-- A student may use Projects Hub only after the existing student verification is approved.
-- Admins are permitted through the existing JWT app_metadata role.
DROP POLICY IF EXISTS "Approved students and admins can view projects" ON public.projects;
CREATE POLICY "Approved students and admins can view projects" ON public.projects
FOR SELECT TO authenticated
USING (
  owner_id = auth.uid()
  OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  OR EXISTS (SELECT 1 FROM public.student_verifications sv WHERE sv.user_id = auth.uid() AND sv.status = 'approved')
);

DROP POLICY IF EXISTS "Approved students can create their own projects" ON public.projects;
CREATE POLICY "Approved students can create their own projects" ON public.projects
FOR INSERT TO authenticated
WITH CHECK (
  owner_id = auth.uid()
  AND (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    OR EXISTS (SELECT 1 FROM public.student_verifications sv WHERE sv.user_id = auth.uid() AND sv.status = 'approved')
  )
);

DROP POLICY IF EXISTS "Owners can update their projects" ON public.projects;
CREATE POLICY "Owners can update their projects" ON public.projects
FOR UPDATE TO authenticated
USING (owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
WITH CHECK (owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

DROP POLICY IF EXISTS "Owners can delete their projects" ON public.projects;
CREATE POLICY "Owners can delete their projects" ON public.projects
FOR DELETE TO authenticated
USING (owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

DROP POLICY IF EXISTS "Approved users can view project roles" ON public.project_roles;
CREATE POLICY "Approved users can view project roles" ON public.project_roles
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id));

DROP POLICY IF EXISTS "Project owners can manage roles" ON public.project_roles;
CREATE POLICY "Project owners can manage roles" ON public.project_roles
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND (p.owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')))
WITH CHECK (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND (p.owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')));

DROP POLICY IF EXISTS "Applicants and project owners can view applications" ON public.project_applications;
CREATE POLICY "Applicants and project owners can view applications" ON public.project_applications
FOR SELECT TO authenticated
USING (
  applicant_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid())
  OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

DROP POLICY IF EXISTS "Approved students can apply to projects" ON public.project_applications;
CREATE POLICY "Approved students can apply to projects" ON public.project_applications
FOR INSERT TO authenticated
WITH CHECK (
  applicant_id = auth.uid()
  AND NOT EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.project_roles r
    JOIN public.projects p ON p.id = r.project_id
    WHERE r.id = project_applications.role_id AND r.project_id = project_applications.project_id AND r.is_open = TRUE AND r.spots_filled < r.spots_total
      AND p.status = 'recruiting'
  )
  AND (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    OR EXISTS (SELECT 1 FROM public.student_verifications sv WHERE sv.user_id = auth.uid() AND sv.status = 'approved')
  )
);

DROP POLICY IF EXISTS "Applicants can withdraw pending applications" ON public.project_applications;
CREATE POLICY "Applicants can withdraw pending applications" ON public.project_applications
FOR UPDATE TO authenticated
USING (applicant_id = auth.uid() AND status = 'pending')
WITH CHECK (applicant_id = auth.uid() AND status = 'withdrawn');

DROP POLICY IF EXISTS "Project owners can review applications" ON public.project_applications;
CREATE POLICY "Project owners can review applications" ON public.project_applications
FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND (p.owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')))
WITH CHECK (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND (p.owner_id = auth.uid() OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')));

DROP POLICY IF EXISTS "Applicants can delete their pending applications" ON public.project_applications;
CREATE POLICY "Applicants can delete their pending applications" ON public.project_applications
FOR DELETE TO authenticated
USING (applicant_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS "Users manage their own bookmarks" ON public.project_bookmarks;
CREATE POLICY "Users manage their own bookmarks" ON public.project_bookmarks
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Keep role capacity accurate when an owner accepts an application.
CREATE OR REPLACE FUNCTION public.skillsync_fill_project_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'accepted' THEN
    UPDATE public.project_roles
      SET spots_filled = LEAST(spots_total, spots_filled + 1),
          is_open = CASE WHEN spots_filled + 1 >= spots_total THEN FALSE ELSE is_open END
      WHERE id = NEW.role_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS project_application_accept_fills_role ON public.project_applications;
CREATE TRIGGER project_application_accept_fills_role
AFTER UPDATE OF status ON public.project_applications
FOR EACH ROW EXECUTE FUNCTION public.skillsync_fill_project_role();

NOTIFY pgrst, 'reload schema';
