# Eluntra monochrome, team-first redesign

This project bundle preserves the existing React + Vite + Supabase application and its authentication, student verification, student directory, projects, events, showcase, messaging, admin dashboard, and AI Project Architect flows.

## Design direction

- Strict black, grey, and white visual system across the application.
- Canvas `#080808`, surface `#121212`, raised surface `#1C1C1C`, border `#2E2E2E`, secondary text `#A3A3A3`, primary text `#F5F5F5`.
- White primary actions with black text; status and error states use monochrome surfaces, icons, and labels.
- Bricolage Grotesque headings and Instrument Sans body text.
- Team board is the first and largest dashboard section, followed by suggested collaborators, then the search field and five popular skills.
- People use circular avatars, skills use pills, and cards remain focused on project/event content.
- Responsive layout, keyboard focus indicators, and reduced-motion support.
- One meaningful motion: a person snapping into an open team slot.

## Files updated

- `src/App.jsx` — Overview-first navigation order, grouped Find / Build / Talk navigation, and admin-only Admin Dashboard visibility. Existing application routes and flows are preserved.
- `src/index.css` — monochrome design tokens, typography, global focus treatment, and reduced-motion support.
- `src/App.css` — monochrome application shell and global monochrome status/error treatment.
- `src/components/Dashboard.jsx` — team-first dashboard, clickable role slots, candidate matching, coverage display, collaborator recommendations, and skill search.
- `src/components/Dashboard.css` — responsive dashboard visual system and the single slot-fill animation.

## Sample data and persistence

The team board is clearly labelled **Sample team board**. It is a front-end interaction prototype, not a saved Supabase team. Adding a student to a sample slot changes local React state only. It does not create a persistent team or write to Supabase. Candidate recommendations and role matches are based on the currently loaded student directory. A persistent team workflow requires a separate Supabase schema and server-side policies.

## Run on Windows

1. Extract `ELUNTRA_TEAM_FIRST_REDESIGN.zip`.
2. Open the extracted `ELUNTRA_SAFE_PUSH` folder in VS Code (the folder containing `package.json`).
3. Open **Terminal → New Terminal**.
4. Run `npm.cmd install`.
5. Copy `.env.example` to a new file named `.env` in the project root.
6. Add your existing Supabase URL and publishable key:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

7. Run `npm.cmd run dev`.
8. Open the localhost URL printed by Vite, usually `http://localhost:5173`.

Do not commit `.env` or expose your Supabase keys. Never put a Supabase service-role key in a Vite frontend environment variable.

## Notes

- Keep the existing Supabase project and migrations. No database migration is required for this visual dashboard prototype.
- The dependency install/build could not be completed in this environment because package installation did not finish. Run `npm.cmd install` and `npm.cmd run build` locally before deploying.
