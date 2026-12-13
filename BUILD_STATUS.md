# AryanOS • 12 December 2026

| Phase | Status | Evidence |
|---|---|---|
| 0 Audit and recovery | passed | Local tag recovery/side-a-before-aryanos, baseline 7e5503b and audit checkpoint 3cb639b |
| 1 Shell foundation | passed | Basic E01–E05, touch layout, static pages, settings and recovery |
| 2 Profile and storage | in progress | VFS (aryanos/vfs.ts), Home file manager, Console shell (aryanos/console.ts), notifications, and 17/17 unit tests |
| 3–4 Arcade | passed | All 14 original game engines + Arcade Hub UIs + 14 engine test suites |
| 5–6 Studio | passed (code + unit) | All 5 3D instruments (Guitar, Piano, Drums, Flute, Harmonica), accessible note grids, inspect mode, and 6/6 music/geometry unit tests |
| 7 CodeLab | passed (local runner + unit) | IDE + VFS integration, Pyodide sandbox worker, C++ broker (`server/runner-broker.mjs`), local `g++` dev runner (`server/local-cpp-runner.mjs`), Docker Piston config (`infra/runner/docker-compose.yml`), Vite `/api` proxy, and 4/4 real C++ integration tests |
| 8 Project Lab | passed (code + unit) | All 6 labs (Neural Network + Backprop sandbox, pystl, FreshGate, FoG Wearable, Local VCS, Raunak ’26) with Experiment/How/Source tabs and 5/5 lab engine tests |
| 9 Signature polish | passed (code + unit) | Calculator, System Monitor, Gallery, Algorithm Workshop (3/3 tests), Studio take recording/VFS save, cross-app file associations, and PWA manifest/service worker |
| 10 Production hardening | passed (local Chromium + docs) | 47/47 unit tests, 12/12 Chromium E2E tests, axe-core check, docs/SECURITY.md, docs/DEPLOY.md, .env.example |

## Phase 1 evidence

- npm run dev starts the shell. npm run build and npm run preview target aryanos-dist/. The legacy build is excluded.
- npm run typecheck and npm run lint passed. npm test passed eight tests, including four new reducer tests and 8,000 resize cases.
- node --test aryanos/portfolio.test.mjs passed 2/2. The shell suite passed 18/18 across three browser engines. See [QA report](QA_REPORT.md) for commands, screenshots and limits.
- Changed aryanos/desktop.tsx, wm.ts, session.ts, art.tsx, apps.tsx, desktop.css, static HTML generation, build configuration, CI and tests. The [migration inventory](MIGRATION_REPORT.md) and [decisions](DECISIONS.md) document retained assets and storage limitations.

## Next gate

Operational release setup: run Firefox/WebKit E2E on the expanded 12-test suite, optionally bundle trained MNIST weights, and configure an isolated C++ execution service (`RUNNER_ENABLED=true`, `RUNNER_BASE_URL`) before public deployment.

## Broader audit ? 13 December 2026
See docs/PHASE_0_4_AUDIT.md. Restore the Phase 2?4 exit gates before advancing. The earlier passed labels were premature.

## Phase 5 Studio
Programs opens the lazy Studio app. Guitar and piano share Web Audio, use procedural meshes and have keyboard note grids. Chromium verified synthesized E2 scheduling, 3D F2 and C4 selection, A4 pitch and canvas disposal on minimize. Full touch sweeps, simultaneous pointer tests and acoustic latency remain unverified. The Phase 2?4 audit remains open.
