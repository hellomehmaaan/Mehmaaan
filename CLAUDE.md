# Mehmaaan: notes for Claude

- **Backend / database work:** read `docs/BACKEND_DECISIONS.md` first. It records every backend decision so far
  (Supabase project, schema, RLS, storage, uploads, CRM, OTA import, Studio portal data model). When you make or change
  a backend decision, update that file in the same PR.
- SQL source of truth: `supabase/migrations/`. DB tests: `supabase/tests/db_tests.sql`.
- Open pull requests against `main` (the repo's default branch is `import-from-vercel`). Pushing to `main` deploys the
  marketing site and dashboard.mehmaaan.in on Vercel.
- Website tours (`/tour`, `/tour/<slug>`): frozen, database-free copies of the dashboard and Studio in `public/tour-app/`,
  played by `src/pages/TourPlayer.tsx` with the steps in `src/tour/steps.ts`. They do not follow the dashboard by
  themselves: run `npm run tour:snapshot`, then `npm run build && npm run tour:test`. See `tour/README.md`.
- Dashboard prototype: `dashboard/index.html` (vanilla JS). Upsell Studio: React app in `studio/`, built to
  `dashboard/studio.html` (`cd studio && npm i && npm run build`, then copy `studio/dist/index.html`).
