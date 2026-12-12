# AryanOS migration • Phase 0

The original working tree was clean on main at 7e5503b460cc9b1e38df2f2948bd22df4c97c3d4, matching the local origin/main reference. This includes the README edit after the initial commit. All 35 tracked files were captured by local annotated tag recovery/side-a-before-aryanos. The rebuild is on rebuild/aryanos. No remote writes or deployments.

To inspect a clean recovery copy use `git worktree add --detach ../side-a-recovery recovery/side-a-before-aryanos`. From that copy run npm ci and npm run dev. The baseline was independently built from git archive using installed dependencies. Ignored outputs, node_modules, personal files and local configuration are outside the tag.

## Inventory and cutover

| Files | Disposition |
|---|---|
| generate.mjs, main.ts, style.css, vite.config.js | Keep Side A runnable until Phase 1 passes. Replace root, navigation, player and scroll layout at cutover. |
| profile.ts, links.mjs | Reuse public project and education fields. Reconcile fog-wearable and local-vcs with fog and vcs, preserve old detail links via redirects. Move credits to system info. |
| models.ts, music.ts, export.mjs | Original procedural geometry, tuning, primary flute chart and export pipeline. Revalidate hit regions and flute data before Studio. No harmonica yet. |
| scene.ts, audio.ts | Review raycasts and synth envelopes for reuse. Discard morph logic, backing scheduler, Copper, Beatles metadata and playlist controls. |
| public/three-license.txt | Retain MIT notice when shipping Three.js. No bundled font, sample, GLB, model weights or portrait found. |
| unit.mjs, qa.spec.js, stress.spec.js, qa/ | Preserve baseline in tag. Port mapping and lifecycle assertions. Retire scroll screenshots and player tests at cutover. |
| .github/workflows/qa.yml, TS, npm, ESLint and Playwright configs | Reuse infrastructure. Update CI and route tests at cutover. |

Phase 0 generates only aryanos-dist/portfolio/index.html from public manifest fields. Legacy dist/, public/, exports/, generated route folders and screenshots are excluded from this output. No old source removed yet. Existing ignored build products remain local. Never deploy a combined directory.

The repository spec in docs is a redacted copy of the 828-line supplied plan. Original SHA-256 is 9F694FCFD89CD42F203CB5857BCE9C7106DD7D565847B9C2F922B0CD05FB592F. The original stays outside Git. No .env file or VITE_/RUNNER_ environment names were detected. A limited tracked-file scan found no common token, private key or Gmail patterns. This is not a full secret audit.

## Phase 1 cutover

npm run dev, build and preview now target aryanos/index.html via aryanos/vite.config.js. Only aryanos-dist/ is the current build output. The old HTML generator, scroll entry, style sheet, scene choreography, root Vite configuration and obsolete browser suites were removed from this branch. The prior soundtrack and backing bus were removed. The unbundled synth, geometry and pitch tests remain for Studio. Existing qa/ images are historical and excluded from the new build.

The reading routes live at /portfolio/, /projects/, /projects/:id/, /resume/ and /contact/. Both fog and fog-wearable, and vcs and local-vcs, resolve to the corresponding project. The old credits page was retired. Runtime license texts are generated at /notices.txt. No publication or remote Git update.
