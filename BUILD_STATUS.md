# AryanOS • 12 December 2026

Phase 0 passed. Local recovery tag recovery/side-a-before-aryanos verified. Baseline passed 4 unit and 10 browser tests with 2 intended skips. npm run test:aryanos passed 2/2 for aryanos/portfolio.mjs. Run npm run dev:aryanos and visit /portfolio/ on port 4196. Phases 1–10 not started. Next step is Phase 1 window reducer tests, then the shell and E01–E05 basic checks. See MIGRATION_REPORT.md, DECISIONS.md and QA_REPORT.md.

## Archived Side A notes

Initial audit — empty Git working tree. No recordings, public PDF or contact approval supplied.

## Local implementation · 12 December 2026

Nine generated HTML pages cover home, six case studies, résumé and credits. Native scroll drives procedural Three.js instruments. A dialog provides keyboard, pointer and touch controls, with the same synth engine in 2D. The site is built for static hosting with Vite and TypeScript. This keeps the content independent of a server. npm pins the dependencies in package-lock.json. No deployment performed.

## Verification

Windows x64, Intel Core i5-13420H, Node 24.13.1 and npm 11.8.0. Browser tests used the local production preview, headless Playwright and Chromium software WebGL. Firefox startup timed out in the sandbox and succeeded outside it.

- npm run typecheck, npm run lint, npm test and npm run assets:validate passed. Four unit tests exercise pitch arithmetic, all 138 fret targets, piano range and key counts, 37 distinct registered flute combinations, geometry and six project slugs. The asset validation command reuses these tests. npm run assets:export produced four JSON models.
- npm run build passed. Vite warned about the lazy scene chunk at 574.56 kB, 145.46 kB gzip. Initial JS was 6.06 kB gzip. Generated HTML scan found zero matches for email and phone link prefixes, Gmail, image tags or PDF references.
- npm run links:validate returned a nonzero exit code. GitHub profile, six repositories, PyPI, X and the Raunak live site returned 200. LeetCode returned 403 and LinkedIn 999. The fingering guide root timed out in Node. Individual octave pages were accessible in the web reader. Status codes alone do not establish accuracy or ownership.
- qa/ contains Chromium captures at 360×800, 390×844, 768×1024, 1280×800, 1440×900 and 1920×1080 plus chapter views. Visual inspection caught a clipped mobile Play button. A width assertion guards against recurrence.
- Browser coverage includes axe checks on home and flute studio, navigation and history, silent initial load, mute during a chord, instrument changes, unavailable audio, touch fallback, reduced motion and static pages with JavaScript disabled. Chromium also checks fret selection and bridge plucking by raycast, A4 oscillator frequency, 50 synthetic three-pointer chords, audio suspension and resume, WebGL loss and pagehide. The Windows WebKit binary lacks AudioContext, so its tests verify unavailable audio messaging and visual interaction. CI is configured but has not run remotely.

## Release review

- Confirm the public contact channel, résumé summary, individual contributions, proposed next steps, awards, reported metrics and social links. The private PDF, phone and email are excluded. No profile text was inferred from LinkedIn or X.
- Beatles metadata is disabled pending an authorized source and integration. Copper is an original synthesized backing loop. All instruments use synth approximations. A licensed acoustic sample library and manual listening review are outstanding.
- Instruments are stylized. The flute uses one primary fingering per pitch from the Woodwind Fingering Guide. The plan's 25-note count conflicts with its C4–C7 range, which spans 37 chromatic notes. Alternate fingerings, full mechanical linkage, manufacturer cross-check and player review remain open. Scroll transitions pair parts by index and shrink unmatched geometry. On phones the full stage is in the hero and studio, with a persistent instrument shortcut elsewhere.
- Remaining checks include real iOS and Android devices, physical latency, acoustic pitch and realism, long-session memory, frame rate, Lighthouse, INP, offline interruption, manual screen reader use and testing all hit zones on physical touch hardware. No claim of full release acceptance.

## Final browser run

npm run test:e2e completed in 35.1 seconds with 10 passing, zero failures and two intentional skips for the Chromium-specific probe in Firefox and WebKit. Axe found no serious or critical violations on the two audited states. A single unthrottled localhost run in Chromium 160 at 1280×720 recorded LCP 180 ms and CLS 0 before interaction. The p95 time from dispatch of the first synthetic pointer event to scheduling the third note was 1.1 ms. This measures software scheduling only. It excludes device input and speaker latency.
