# AryanOS

A desktop for curiosity. This is a browser-based portfolio for Aryan Singh. The current build includes the Phosphor shell, four workspaces, a scratchpad, desktop preferences and public portfolio pages.

![AryanOS desktop](docs/desktop.png)

[Mobile view](docs/mobile.png) · [Build status](BUILD_STATUS.md) · [Verification](QA_REPORT.md) · [Migration](MIGRATION_REPORT.md)

## Run locally

Use Node 24 and npm. Run `npm ci` once and `npm run dev` to start. Open the URL printed by Vite. Restart after editing profile.ts or the static generator. Use `npm run build` then `npm run preview` for the release build. The only deployable directory is `aryanos-dist/`. Serve directory indexes and restrict SPA rewrites to the desktop. The old Side A build in dist/ is obsolete.

## Navigation

- Double-click desktop icons, tap on touch screens or press Enter. Open Programs with Alt+Shift+Space, search with Ctrl+K, and switch workspaces with Alt+Shift+1 through 4. Alt+Shift+Tab opens Overview. Alt+Shift+D shows the desktop. Buttons are available if the host claims a shortcut.
- Drag a title to the side or top to snap. Double-click to maximize or restore. Focus a title button and use arrows to move or Shift+arrows to resize. The title icon opens the window menu. Escape cancels a drag or menu.
- Open `/?app=projects` to launch Projects or `/?safe=1` for a temporary session without restoration or saving. Use `/portfolio/`, `/projects/`, `/resume/` and `/contact/` without JavaScript.
- A single plain-text scratchpad draft, preferences and window layout are stored in IndexedDB on this origin. Export text before clearing browser data. Avoid editing in concurrent tabs until revision-aware storage is implemented. No host file access, analytics, execution service or soundtrack.

## Architecture and verification

The React shell in aryanos/desktop.tsx uses Zustand and the pure reducer in wm.ts. session.ts owns restoration. apps.tsx loads on demand. art.tsx draws the original landscape and terminal. portfolio.mjs generates independent HTML from profile.ts. Runtime licenses are included in /notices.txt. See [decisions](DECISIONS.md) for scope and limitations.

Run `npm run lint`, `npm run typecheck`, `npm test`, `npx playwright install chromium firefox webkit`, `npm run test:aryanos`, then `npm run test:e2e`. The last two commands start temporary local servers on ports 4196 and 4201. Tests regenerate screenshots. The Studio mapping tests cover retained source only. Studio, Arcade, CodeLab, Project Lab and the full virtual filesystem belong to later phases.

