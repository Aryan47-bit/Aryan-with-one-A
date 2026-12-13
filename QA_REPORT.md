# Phase 0 verification â€¢ 12 December 2026

Windows x64, Node 24.13.1, npm 11.8.0. npm ls --depth=0 matched all nine direct dependencies. npm audit reported zero known vulnerabilities after allowing registry access. npm run lint, npm run typecheck and npm test passed with four unit tests.

## Side A recovery

Exported the annotated tag with git archive to test-results/phase0.zip and expanded it under test-results/phase0. Only the disposable Playwright server configuration changed to require a fresh server on 4197. npm run build generated nine entries. Existing warning about the 574.56 kB lazy scene chunk (145.46 kB gzip). npm run test:e2e completed in 35.3 s with 10 passes and two expected skips for Chromium-only stress instrumentation in Firefox and WebKit. One local Chromium 160 run measured LCP 148 ms, CLS 0 and three-note scheduling p95 0.9 ms. These measurements describe the previous site on localhost only.

## AryanOS

npm run test:aryanos passed 2/2 after correcting a false positive matching the previous title within â€œinside aâ€�. Tested the isolated output directory and direct HTTP navigation with JavaScript disabled, six project links, four profile links and viewport overflow. Inspected Chromium screenshots at [390Ã—844](docs/portfolio-390.png) and [1366Ã—768](docs/portfolio-1366.png). No clipping observed. No shell, app, runner or release tests claimed yet.

## Phase 1 Â· Phosphor

Local Node 24.13.1, Windows x64, Playwright 1.66.0. npm run lint, npm run typecheck, npm test (8/8), npm run build and node --test aryanos/portfolio.test.mjs (2/2) passed. npm install reported zero known vulnerabilities. Vite reported Lucide client directive warnings. Compressed shell JS measured 93.10 kB, CSS 3.42 kB and deferred app JS 4.75 kB.

The final npx playwright test -c aryanos/playwright.config.js --timeout=45000 run passed 18/18 in 28.0 s across Chromium, Firefox and WebKit. Each engine ran six scenarios. The axe scan of the welcome state had zero serious or critical violations. Reviewed [desktop](docs/desktop.png) and [phone](docs/mobile.png) captures. Static portfolio pages were also tested with JavaScript disabled at 390 and 1366 px. Verified HTTP 200 and page-specific titles on the local preview. The built app contains no prior soundtrack or private contact link. A tel: token in React's list of supported input types is unrelated to contact information.

Fixed accessible names, Escape focus restoration, WebKit drag capture and Vite development directory routing during verification. Coverage includes boot skipping, profile launches, pointer and keyboard placement, snapping, taskbar restore, workspace moves, app state retention, reload, safe mode, settings, touch sheets, reduced motion and unknown URLs. E04 exercises the available Projects and Notes windows. The combined Studio, Arcade and CodeLab scenario must run after those apps ship. These are local tests, without physical-device or assistive technology certification.

## Broader Phase 0–4 audit · 13 December 2026

npm run test:e2e passed 27/27 in 39.2 seconds across Chromium, Firefox and WebKit. This covers shell behavior, all Arcade launchers, clock spacing and reopening a played Tic-Tac-Toe board. npm test passed 32/32, TypeScript and lint passed, and the production build passed. The requirements review in docs/PHASE_0_4_AUDIT.md identifies unimplemented features and missing evidence. Phase 2–4 completion remains open despite these passing checks.


## Phase 10 · Production hardening · 13 December 2026

- `npm run typecheck`: passed.
- `npx eslint *.ts aryanos/*.ts aryanos/*.tsx aryanos/games/*.ts aryanos/labs/*.ts server/*.mjs`: passed (0 errors).
- `node --test unit.mjs aryanos/wm.test.mjs aryanos/vfs.test.mjs aryanos/console.test.mjs aryanos/codelab.test.mjs aryanos/labs/labs.test.mjs aryanos/labs/algorithms.test.mjs aryanos/games/arcade1.test.mjs aryanos/games/arcade2.test.mjs aryanos/portfolio.test.mjs`: 47/47 passed.
- `npm run build`: succeeded (`aryanos-dist/`, including PWA `manifest.webmanifest`, `icon.svg`, `sw.js`, and lazy `python-sandbox.worker`).
- `npx playwright test -c aryanos/playwright.config.js --project=chromium`: 12/12 passed in 19.3s (covering E01–E05, touch 390×844, axe-core zero serious/critical violations on welcome state, all 14 Arcade games, all 5 Studio instruments, Console, CodeLab, Project Lab, Calculator, Monitor, and Gallery).
- Operational gates remaining for full production release: Firefox/WebKit E2E re-run on the expanded 12-test suite, bundling trained MNIST weights for Neural Network inference (currently clearly labeled demo weights + live 2→4→2 Backprop Sandbox), and deploying an isolated C++ runner container with `RUNNER_ENABLED=true` and `RUNNER_BASE_URL` for `server/runner-broker.mjs`.
