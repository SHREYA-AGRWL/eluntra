# SkillSync Projects Hub setup

This build adds a real Projects Hub to the existing Phase 2 application.

## What is included
- Browse and search student-created projects.
- Filter by project category.
- Create a project with a summary, description, category, timeline, work mode, required skills, and an initial open role.
- Save and unsave projects.
- Apply to an open role with a short introduction.
- Track your own applications.
- Project owners can review applications and accept or decline them.
- Accepting an application updates the role's filled spots and closes it when full.
- RLS policies restrict project discovery and creation to approved students and admins, based on the existing `student_verifications` table and admin JWT role.

## Safety
- This archive is a separate working copy. It does not deploy or change the production app.
- Apply the migration only to the TEST Supabase project (`udqzvghhkjvporhhxlve`).
- Do not run the migration against production.
- The migration assumes `public.student_verifications(user_id, status)` exists, matching the existing app's verification query. Review the schema before running.

## Database migration
1. Open the TEST Supabase project.
2. Open SQL Editor and create a new query.
3. Paste the complete contents of `supabase/migrations/20261203_projects_hub.sql`.
4. Run it and confirm it completes without errors.
5. Restart the Vite dev server and test with two approved test student accounts.

## Test checklist
1. Approved student A creates a project with an open role.
2. Approved student B can discover the project and save it.
3. Student B applies to the role.
4. Student A sees the application and accepts it.
5. Student B sees the application status as accepted.
6. Role filled spots increase and the role closes when capacity is reached.
7. Student A can see and manage their own project; another student cannot edit it.
8. An unverified account cannot create or browse projects through the database policies.

## Current scope / known next improvements
- Project creation currently creates one initial role. Additional role management, editing/deleting projects, team roster display, and profile names on incoming applications are follow-on enhancements.
- Project images, comments, updates, and real-time subscriptions are not included in this first functional release.


## Projects Hub deadline and deletion update (2026-12-04)

Before using this frontend update, apply `supabase/migrations/20261204_projects_deadline_delete.sql` in the TEST Supabase SQL Editor. This adds the optional `application_deadline` date, keeps project deletion owner/admin-only, and enforces the deadline in the application INSERT policy.

Project owners can set or change a deadline from the project details panel and delete their own projects after a confirmation prompt. Deletion cascades to roles, applications, and bookmarks. Students cannot submit applications after the deadline (including by bypassing the browser UI).
