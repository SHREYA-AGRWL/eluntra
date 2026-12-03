-- SkillSync Production Release 1.0
-- Corrective application security migration

REVOKE UPDATE ON public.project_applications FROM authenticated;
GRANT UPDATE (status) ON public.project_applications TO authenticated;

REVOKE UPDATE ON public.project_roles FROM authenticated;
GRANT UPDATE (role_title, required_skills, spots_total, is_open)
ON public.project_roles TO authenticated;

CREATE OR REPLACE FUNCTION public.skillsync_validate_application_update()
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
     OR NEW.pitch IS DISTINCT FROM OLD.pitch
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Application details cannot be changed after submission';
  END IF;

  IF OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending applications can be updated';
  END IF;

  IF NEW.status NOT IN ('accepted', 'rejected', 'withdrawn') THEN
    RAISE EXCEPTION 'Invalid application status transition';
  END IF;

  is_admin := COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';

  SELECT EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = OLD.project_id AND p.owner_id = auth.uid()
  ) INTO is_owner;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authenticated user required';
  END IF;

  IF auth.uid() = OLD.applicant_id THEN
    IF NEW.status <> 'withdrawn' THEN
      RAISE EXCEPTION 'Applicants may only withdraw their own pending applications';
    END IF;
  ELSIF is_owner OR is_admin THEN
    IF NEW.status NOT IN ('accepted', 'rejected') THEN
      RAISE EXCEPTION 'Project owners may only accept or reject applications';
    END IF;
  ELSE
    RAISE EXCEPTION 'Not authorized to update this application';
  END IF;

  NEW.reviewed_at := CASE
    WHEN NEW.status IN ('accepted', 'rejected') THEN NOW()
    ELSE NULL
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_project_application_update
ON public.project_applications;

CREATE TRIGGER validate_project_application_update
BEFORE UPDATE ON public.project_applications
FOR EACH ROW
EXECUTE FUNCTION public.skillsync_validate_application_update();

CREATE OR REPLACE FUNCTION public.skillsync_fill_project_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status = 'pending' AND NEW.status = 'accepted' THEN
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

DROP TRIGGER IF EXISTS project_application_accept_fills_role
ON public.project_applications;

CREATE TRIGGER project_application_accept_fills_role
AFTER UPDATE OF status ON public.project_applications
FOR EACH ROW
EXECUTE FUNCTION public.skillsync_fill_project_role();

NOTIFY pgrst, 'reload schema';
