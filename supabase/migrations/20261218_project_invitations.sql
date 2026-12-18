-- Eluntra project invitations.
-- Adds invitation support to the existing project_applications workflow.
-- No new table is created. Invitations remain attached to project_id, role_id
-- and applicant_id, so the existing Projects Hub can display and manage them.

ALTER TABLE public.project_applications
  ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.project_applications
  DROP CONSTRAINT IF EXISTS project_applications_status_check;

ALTER TABLE public.project_applications
  ADD CONSTRAINT project_applications_status_check
  CHECK (status IN ('pending', 'invited', 'accepted', 'rejected', 'withdrawn'));

CREATE INDEX IF NOT EXISTS project_applications_invited_by_idx
  ON public.project_applications(invited_by, created_at DESC);

GRANT UPDATE (status) ON public.project_applications TO authenticated;

-- An approved student may apply for another student's open role.
-- A project owner may also invite a verified student to an open role.
DROP POLICY IF EXISTS "Approved students can apply to projects"
  ON public.project_applications;

CREATE POLICY "Approved students can apply or owners can invite"
ON public.project_applications
FOR INSERT
TO authenticated
WITH CHECK (
  (
    (
      applicant_id = auth.uid()
    AND invited_by IS NULL
    AND status = 'pending' 
    AND NOT EXISTS (
      SELECT 1
      FROM public.projects p
      WHERE p.id = project_id AND p.owner_id = auth.uid()
    )
  )
  OR
  (
    invited_by = auth.uid()
    AND applicant_id <> auth.uid()
    AND status = 'invited'
    AND EXISTS (
      SELECT 1
      FROM public.projects p
      WHERE p.id = project_id AND p.owner_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1
      FROM public.student_verifications invitee_verification
      WHERE invitee_verification.user_id = project_applications.applicant_id
        AND invitee_verification.status = 'approved'
    )
    )
  )
  AND EXISTS (
    SELECT 1
    FROM public.project_roles r
    JOIN public.projects p ON p.id = r.project_id
    WHERE r.id = project_applications.role_id
      AND r.project_id = project_applications.project_id
      AND r.is_open = TRUE
      AND r.spots_filled < r.spots_total
      AND p.status = 'recruiting'
  )
  AND (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    OR EXISTS (
      SELECT 1
      FROM public.student_verifications sv
      WHERE sv.user_id = auth.uid() AND sv.status = 'approved'
    )
  )
);

-- Applicants may withdraw their own pending applications.
DROP POLICY IF EXISTS "Applicants can withdraw pending applications"
  ON public.project_applications;

CREATE POLICY "Applicants can withdraw pending applications"
ON public.project_applications
FOR UPDATE
TO authenticated
USING (applicant_id = auth.uid() AND status = 'pending')
WITH CHECK (applicant_id = auth.uid() AND status = 'withdrawn');

-- A student receiving an invitation may accept or decline it.
DROP POLICY IF EXISTS "Invitees can respond to project invitations"
  ON public.project_applications;

CREATE POLICY "Invitees can respond to project invitations"
ON public.project_applications
FOR UPDATE
TO authenticated
USING (applicant_id = auth.uid() AND status = 'invited')
WITH CHECK (
  applicant_id = auth.uid()
  AND status IN ('accepted', 'rejected')
);

-- Owners can accept or reject applications they received, but cannot accept
-- invitations on behalf of the invited student.
DROP POLICY IF EXISTS "Project owners can review applications"
  ON public.project_applications;

CREATE POLICY "Project owners can review applications"
ON public.project_applications
FOR UPDATE
TO authenticated
USING (
  status = 'pending'
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_id
      AND (
        p.owner_id = auth.uid()
        OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
      )
  )
)
WITH CHECK (
  status IN ('accepted', 'rejected')
  AND EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = project_id
      AND (
        p.owner_id = auth.uid()
        OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
      )
  )
);

-- Validate status transitions and protect the invitation identity fields.
CREATE OR REPLACE FUNCTION public.eluntra_validate_application_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  is_admin boolean;
  is_owner boolean;
BEGIN
  IF NEW.project_id IS DISTINCT FROM OLD.project_id
     OR NEW.role_id IS DISTINCT FROM OLD.role_id
     OR NEW.applicant_id IS DISTINCT FROM OLD.applicant_id
     OR NEW.invited_by IS DISTINCT FROM OLD.invited_by
     OR NEW.pitch IS DISTINCT FROM OLD.pitch
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Application and invitation details cannot be changed after submission';
  END IF;

  is_admin := COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';

  SELECT EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = OLD.project_id AND p.owner_id = auth.uid()
  ) INTO is_owner;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authenticated user required';
  END IF;

  IF OLD.status = 'pending'
     AND auth.uid() = OLD.applicant_id
     AND NEW.status = 'withdrawn' THEN
    NULL;
  ELSIF OLD.status = 'pending'
        AND (is_owner OR is_admin)
        AND NEW.status IN ('accepted', 'rejected') THEN
    NULL;
  ELSIF OLD.status = 'invited'
        AND auth.uid() = OLD.applicant_id
        AND NEW.status IN ('accepted', 'rejected') THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'This application or invitation cannot be updated by this user';
  END IF;

  NEW.reviewed_at := CASE
    WHEN NEW.status IN ('accepted', 'rejected') THEN NOW()
    ELSE NULL
  END;

  RETURN NEW;
END;
$$;

-- Acceptance from either a pending application or a project invitation fills
-- exactly one role seat. The existing capacity check remains authoritative.
CREATE OR REPLACE FUNCTION public.eluntra_fill_project_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IN ('pending', 'invited') AND NEW.status = 'accepted' THEN
    UPDATE public.project_roles
    SET
      spots_filled = spots_filled + 1,
      is_open = CASE
        WHEN spots_filled + 1 >= spots_total THEN FALSE
        ELSE is_open
      END
    WHERE id = NEW.role_id
      AND spots_filled < spots_total
      AND is_open = TRUE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'No available positions remain for this role';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_project_application_update
  ON public.project_applications;

CREATE TRIGGER validate_project_application_update
BEFORE UPDATE ON public.project_applications
FOR EACH ROW
EXECUTE FUNCTION public.eluntra_validate_application_update();

DROP TRIGGER IF EXISTS project_application_accept_fills_role
  ON public.project_applications;

CREATE TRIGGER project_application_accept_fills_role
AFTER UPDATE OF status ON public.project_applications
FOR EACH ROW
EXECUTE FUNCTION public.eluntra_fill_project_role();

-- Enable the dashboard's one-shot seat-fill animation when Realtime is
-- available in this Supabase project. This is safe to run more than once.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1
       FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'project_applications'
     ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.project_applications';
  END IF;
END;
$$;

NOTIFY pgrst, 'reload schema';
