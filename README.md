# ELUNTRA

ELUNTRA is a React + Vite + Supabase student networking and collaboration platform.

## Local development

1. Install Node.js (use the current LTS release).
2. Create a local `.env` file with the Supabase values for the same project used by your deployed ELUNTRA app:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

3. Install dependencies and start the app:

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

4. Verify a production build before deployment:

   ```powershell
   npm.cmd run build
   ```

Never commit `.env` or service-role keys. The browser app must use only the Supabase publishable/anon key.

## Supabase migrations

Back up the connected Supabase project before applying migrations. Run SQL only in the Supabase project whose URL matches `VITE_SUPABASE_URL` in the local environment used by the deployed app. Do not switch projects or edit `.env` to work around a missing-table error.

For the latest Events and professional-profile features, run in this order:

1. `supabase/migrations/20261206_events_hub.sql` — creates the campus events table and its access policies.
2. `supabase/migrations/20261207_professional_profiles_and_event_engagement.sql` — adds professional profile fields plus event bookmarks and student interest records.

If the Showcase feature has not yet been installed in this same project, also review and run `supabase/migrations/20261206_project_showcase.sql` as appropriate for that existing feature. Do not rerun unrelated migrations blindly; review the current schema and policies first.

These migrations are additive. They do not execute automatically when the frontend deploys.

## Professional profiles

Students can optionally add a professional headline, LinkedIn/GitHub/portfolio links, experience, certifications and achievements in the profile editor. The existing name, course, bio, institution, skills, interests and availability remain part of the same profile.

## Hackathons & Events

Students can browse and filter by type, mode and date, save events, and mark themselves interested. The registration link on an event opens the organiser's external registration page; ELUNTRA does not claim to complete an external registration.

Verified students and admins can publish events, following the existing verification policy.
