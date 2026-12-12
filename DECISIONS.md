# Phase 0 decisions

- Keep Node 24.13.1 and npm 11.8.0 with lockfile v3. Installed direct versions match package.json. Vite 8.4.2, TypeScript 6.0.3, Three and its types 0.187.0, Playwright 1.66.0, axe integration 4.14.1, ESLint 10.17.0, typescript-eslint 8.75.0 and Prettier 3.10.2 remain pinned. No scroll-only packages. No new runtime dependency required for static HTML.
- Resolve and pin compatible React, React DOM, router and state packages during shell implementation. Test pure window reducers before pointer UI. Keep large runtimes and rendering libraries out of the initial shell. Use a separate versioned IndexedDB namespace for the VFS.
- The first independent entry is /portfolio/. Use escaped text and allowlisted external hosts. No remote embeds, execution endpoint, audio or telemetry. Require verified runtime isolation before CodeLab execution.
- Use generic C++ wording for pystl until the C++17 versus C++20 discrepancy is verified. The Phase 0 page uses section 6 and the prior public manifest. The specified second résumé was absent at the named Downloads location. Verify reported claims and PDF annotations before release. No email, raw PDF or photo approved for publication.

## Phase 1 · Shell

React 19.3.1 with React DOM, React Router 8.5.4 and Zustand 5.1.0 run under Vite. React Router observes navigation, and the static page generator owns standalone reading routes. The compiled registry only exposes functional programs. Eight singletons share a lazy app chunk. Window array order determines stacking and the last visible window in each workspace owns focus. Snap and maximize preserve the normal rectangle. During pointer capture the frame updates locally and commits bounds at release.

IndexedDB aryanos-v1 has a versioned shell record. Validation rejects unknown apps, broken geometry and duplicates. Safe mode bypasses storage. A single draft provides a persistence exercise before Phase 2 introduces the VFS. Session-level conflict handling across tabs is deferred.

The original SVG terminal and procedural canvas wallpaper avoid WebGL requirements in the shell. The future 3D boot terminal belongs to Phase 9. IBM Plex Mono and Sans are bundled from Fontsource under OFL. Lucide icons use the package's ISC and MIT notices. See generated notices.txt for the licenses of these assets and runtime dependencies.
