# Eluntra UI polish

## Changed files
- `src/App.jsx` — page-specific header subtitles.
- `src/App.css` — sidebar active state, group labels, admin pill spacing, content alignment, landing track/timeline styles.
- `src/Auth.jsx` — selectable two-column collaboration tracks and connected workflow timeline with prominent verification step.
- `src/components/EventsHub.jsx` — compact Events header.
- `src/components/EventsHub.css` — compact event layout and above-the-fold filters.
- `src/components/Dashboard.css` — subtle dotted network motif behind empty team board, stronger collaborator reasons, search placeholder sizing.
- `src/components/Dashboard.jsx` — complementary-skill-first recommendation reasoning.

No database changes or new tables are required. Existing Supabase data and table names are unchanged.

## Windows setup
1. Extract the full project ZIP.
2. Open the extracted project folder (the folder containing `package.json`) in VS Code.
3. Open Terminal with `Ctrl + ~`.
4. Run `npm.cmd install`.
5. Ensure your existing `.env` values are present.
6. Run `npm.cmd run dev`.
7. For a production check, run `npm.cmd run build`.

The track browser and workflow timeline use existing landing-page category content from `src/Auth.jsx`. No sample student or event records have been added.
