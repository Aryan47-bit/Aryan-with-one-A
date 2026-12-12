# Phase 0 verification • 12 December 2026

Windows x64, Node 24.13.1, npm 11.8.0. npm ls --depth=0 matched all nine direct dependencies. npm audit reported zero known vulnerabilities after allowing registry access. npm run lint, npm run typecheck and npm test passed with four unit tests.

## Side A recovery

Exported the annotated tag with git archive to test-results/phase0.zip and expanded it under test-results/phase0. Only the disposable Playwright server configuration changed to require a fresh server on 4197. npm run build generated nine entries. Existing warning about the 574.56 kB lazy scene chunk (145.46 kB gzip). npm run test:e2e completed in 35.3 s with 10 passes and two expected skips for Chromium-only stress instrumentation in Firefox and WebKit. One local Chromium 160 run measured LCP 148 ms, CLS 0 and three-note scheduling p95 0.9 ms. These measurements describe the previous site on localhost only.

## AryanOS

npm run test:aryanos passed 2/2 after correcting a false positive matching the previous title within “inside a”. Tested the isolated output directory and direct HTTP navigation with JavaScript disabled, six project links, four profile links and viewport overflow. Inspected Chromium screenshots at [390×844](docs/portfolio-390.png) and [1366×768](docs/portfolio-1366.png). No clipping observed. No shell, app, runner or release tests claimed yet.
