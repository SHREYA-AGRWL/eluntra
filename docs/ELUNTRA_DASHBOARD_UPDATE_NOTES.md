# Eluntra dashboard and project invitations update

This update continues the supplied monochrome Eluntra project. It does not replace the existing React/Vite/Supabase application.

## Changed files

Replace these exact paths in the existing project:

- `src/App.jsx` — preserves the previous sidebar fix and gives AI Project Architect and Showcase different icons.
- `src/App.css` — keeps the sidebar navigation scrollable while keeping the signed-in profile visible at laptop heights.
- `src/components/Dashboard.jsx` — real project selection, accepted member profiles, skill matching, open-slot invites, no-project suggestions and team-board refresh.
- `src/components/Dashboard.css` — switcher, invite controls and reduced-motion-aware seat-fill animation.
- `src/components/ProjectsHub.jsx` — displays incoming project invitations and lets the invited student accept or decline.
- `supabase/migrations/20261218_project_invitations.sql` — adds invitation support to the existing `project_applications` table.

`App.jsx` and `App.css` belong in `src/`. Do not put them in the project root.

## Why one SQL change is needed

The existing `project_applications` table supports a student applying for a role (`applicant_id` must be the signed-in student). It does not support a project owner sending an application row to a different student. Reusing the current application row without distinguishing who initiated it would bypass the existing row ownership rules.

The migration therefore adds one nullable `invited_by` column and an `invited` status to the existing `project_applications` table. It adds narrowly scoped RLS policies and updates the existing status-validation and seat-capacity triggers. **It creates no new table and no profile columns.**

The invited student sees the invitation in Projects Hub → My applications, then accepts or declines. Acceptance fills the existing `project_roles` seat using the existing capacity trigger. The dashboard's realtime subscription listens for the application status change and animates the newly filled seat.

## Apply the SQL

1. Open your Supabase project.
2. Open **SQL Editor** from the left sidebar.
3. Choose **New query**.
4. Open `supabase/migrations/20261218_project_invitations.sql` from this project.
5. Copy the entire file into the SQL Editor.
6. Click **Run**.
7. Confirm the query completes successfully before testing the new frontend.

The migration is designed to be rerunnable. It does not insert or delete project/application data. Still, apply it to your test Supabase project first and take a backup before production changes.

## Install and run on Windows

1. Extract the full project ZIP.
2. Open the extracted project folder in VS Code (the folder containing `package.json`).
3. Open Terminal → New Terminal.
4. Run:

   ```powershell
   npm.cmd install
   ```

5. Ensure your existing `.env` file contains the Supabase URL and publishable key used by your project. Do not commit `.env`.
6. Start the app:

   ```powershell
   npm.cmd run dev
   ```

7. For a production compilation check:

   ```powershell
   npm.cmd run build
   ```

## Test each fix

### 1. Invite action on open slots

- Sign in as a verified project owner.
- Open Overview and click an open dashed team slot.
- Each matching student should have **View profile** and **Invite** actions.
- Click Invite. Confirm the button shows **Sending…**, then **Sent**.
- Sign in as that invited student and open Projects Hub → My applications.
- Accept the invitation. The owner should see the slot fill after the Supabase Realtime update. If Realtime is unavailable, refresh Overview after acceptance.

### 2. No-project dashboard

- Use a verified account with no owned or accepted project.
- Confirm **Create your first team**, **Suggested collaborators**, and the search section all remain visible.
- Add skills to that user's profile and confirm suggestion reasons refer to shared or complementary skills from that profile.

### 3. Role labels

- Create a role titled `Frontend Developer` with `React, TypeScript` as required skills.
- Confirm its empty seat says **Needs Frontend Developer** and shows `React · TypeScript` beneath it.

### 4. Accepted member names and avatars

- Accept an application to a project.
- Confirm the dashboard queries `profiles` directly using `id, name, college, course, branch, year, skills`.
- The existing `Avatar` component is initials-based; no guessed avatar/photo column is introduced.

### 5. Skill matching

- Give a test student only `Python`.
- Confirm Python alone does not match a `Machine Learning Engineer` role or cover its Python requirement in that ML role.
- Add `PyTorch` or `scikit-learn` to that student's skills and confirm the ML match becomes eligible.
- Confirm Python can still match a Backend role when Python is listed as a required skill.

### 6. Project switcher

- Use an account with at least two owned projects, or one owned project and one accepted project.
- Confirm the latest owned project is selected by default.
- Switch projects and confirm roles, accepted members and skill coverage update.

### 7. Join animation

- Keep the owner's Overview open while the invited student accepts the invitation in another session.
- Confirm the new member's circle settles into the seat once.
- Enable Windows Settings → Accessibility → Visual effects → Animation effects off (or use the browser's reduced-motion emulation) and confirm the animation is suppressed.

## Notes and limitations

- Project and profile names are read from the existing schema in the supplied code: `projects`, `project_roles`, `project_applications`, and `profiles`.
- Accepted applicant profiles are queried directly from `profiles`, even when those people are absent from the currently loaded Discover list.
- The existing `Avatar` component renders initials in a circle. The supplied app code does not establish an image URL column for student profile photos, so this update does not invent one.
- Realtime is enabled for `project_applications` by the migration when the Supabase `supabase_realtime` publication exists. If Realtime is disabled at the project level, invitation sending and accepting still work; refresh Overview to reload the board.
