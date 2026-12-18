# ELUNTRA Events Hub update

This update is based on the ELUNTRA Showcase project folder and preserves the existing authentication, Projects Hub, Showcase, connections, messages, and verification code.

## Included
- Adds **Hackathons & Events** to the desktop and mobile navigation.
- Adds a responsive Events Hub page with event creation, event-type filters, search, dates, organiser, mode, location, description, and registration URL.
- Adds the missing Calendar icon export.
- Includes an idempotent Supabase migration for `public.campus_events` and its row-level security policies.

## Install
1. Keep your existing working ELUNTRA folder as a backup.
2. Extract this ZIP into a new folder.
3. Copy your existing `.env` into the extracted folder. Do not share or upload `.env`.
4. In the Supabase project used by that `.env`, open SQL Editor and run these two migrations in order:
   - `supabase/migrations/20261206_project_showcase.sql`
   - `supabase/migrations/20261206_events_hub.sql`
   (The Showcase migration creates the missing updates, comments, reactions and image bucket; the Events migration creates the events table and permissions.)
5. In PowerShell, from the extracted folder (the one containing `package.json`), run:
   `npm.cmd install`
   then `npm.cmd run dev`.

## Important
- The Events page reads and writes `public.campus_events`.
- Showcase reads and writes `project_updates`, `project_update_comments`, `project_update_reactions`, and the `project-showcase` Storage bucket.
- Students need an approved `student_verifications` row to publish; admins are also permitted by the migration.
- This package does not include `.env` or any Supabase secrets.
- Run the migration against the same Supabase project configured in your `.env`.
- A production build could not be verified in this environment because dependency installation timed out. Verify locally before deploying.

## Showcase milestones and admin moderation update (2026-12-08)

This update adds a project milestone timeline, team milestone publishing, report submission for project updates and events, and an admin control-center section for platform counts, report review, and event/project-update moderation. Existing student verification and institution-request review remain in the Admin area.

Apply `supabase/migrations/20261208_showcase_milestones_admin_moderation.sql` only after the existing Events and Project Showcase migrations have been applied to the Supabase project connected to this app. The migration expects `public.eluntra_can_manage_project(uuid)` from `20261206_project_showcase.sql` and the existing `student_verifications` table.

Reports can be submitted by approved students. Admin access is checked using the existing `app_metadata.role = 'admin'` convention. Admin moderation currently removes event or project-update records; this is permanent and prompts for confirmation. Milestones and project updates form the project's progress history; achievement updates can be published using the existing Achievement update type.
