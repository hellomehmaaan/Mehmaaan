# Product tours (mehmaaan.in/tour)

The tours run on a frozen copy of the product screens. They are separate from the dashboard: no database, no login,
nothing sent, nothing saved. Everything lives in the visitor's memory and is gone when the tab closes.

- `public/tour-app/dashboard.html`: copy of `dashboard/index.html` with sample data for the tour
- `public/tour-app/studio.html`: tour build of `studio/` (entry `studio/src/tour-main.tsx`)
- `src/tour/`: the tour player, the guide card and the steps (`steps.ts`)

Editing the dashboard or Studio does **not** change the tours. To bring new screens into the tours:

    npm run tour:snapshot   # rebuild both copies (run `npm ci` in studio/ once first)
    npm run build && npm run tour:test   # click through all three tours on desktop and phone

The snapshot script stops if a line it needs to patch has changed.

The test needs Playwright with Chromium. It is not a dependency of this repository; with a global install, set
`NODE_PATH=$(npm root -g)`.
