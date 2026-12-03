-- SkillSync Projects Hub: application deadlines and owner deletion.
-- Apply in the TEST Supabase project before deploying this frontend update.

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS application_deadline DATE;

-- Ensure the owner delete policy exists (child records cascade from projects).
DROP POLICY IF EXISTS "Owners can delete their projects" ON public.projects;
CREATE POLICY "Owners can delete their projects" ON public.projects
FOR DELETE TO authenticated
USING (
  owner_id = auth.uid()
  OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
);

-- Enforce deadlines in the database, not only in the browser.
DROP POLICY IF EXISTS "Approved students can apply to projects" ON public.project_applications;
CREATE POLICY "Approved students can apply to projects" ON public.project_applications
FOR INSERT TO authenticated
WITH CHECK (
  applicant_id = auth.uid()
  AND NOT EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_id AND p.owner_id = auth.uid()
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
      AND (p.application_deadline IS NULL OR p.application_deadline >= CURRENT_DATE)
  )
  AND (
    COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.student_verifications sv
      WHERE sv.user_id = auth.uid() AND sv.status = 'approved'
    )
  )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_bookmarks TO authenticated;
NOTIFY pgrst, 'reload schema';
