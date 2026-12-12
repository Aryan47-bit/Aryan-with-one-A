# Aryan Singh / Side A

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. The dev task regenerates the static pages at startup. Restart after editing profile.ts or generate.mjs. Run `npm run build` and `npm run preview` for the production version. Serve dist/ at the root of an HTTPS static host with directory indexes enabled. No API keys, backend, cookies or account are required.

## Editing



- profile.ts contains the résumé, project evidence, roles, proposed next steps and public links. generate.mjs creates the HTML, including benchmark labels. Review any first-person statements with the owner before publishing. Keep personal contact details out of these files.
- vite.config.js declares the static entry points. Project pages, credits, résumé and home copy work without JavaScript. style.css uses system fonts and CSS record artwork.
- main.ts handles modal focus, keyboard shortcuts, note release, motion preferences and native scroll progress. The Play button follows the current section. Choose another instrument in the studio. Enable sound explicitly, then use the note controls. For keyboard shortcuts focus the instrument group. Use Escape to close.
- music.ts holds MIDI and fret logic. Guitar selectors run from string 6 to 1. Piano and flute use A W S E D F T G Y H U J K, with octave buttons. Flute codes store pressed controls by hexadecimal index in fluteKeys. Use the low register through C♯5, middle through C♯6, then high. Compare the [first](https://www.wfg.woodwind.org/flute/fl_bas_1.html), [second](https://www.wfg.woodwind.org/flute/fl_bas_2.html) and [third](https://www.wfg.woodwind.org/flute/fl_bas_3.html) octave references. C4 through C7 inclusive is 37 notes.
- models.ts builds original meshes at runtime. scene.ts interpolates positions, scales and quaternions from scroll progress. Compatible parts move between models, incompatible geometry shrinks and expands. Raycasting uses separate fret targets. Run `npm run assets:export` to create Three.js ObjectLoader JSON snapshots in exports/. The runtime only needs the source generator.
- audio.ts controls the Web Audio graph. Adjust the original Copper loop in backing() using MIDI numbers and seconds. The track selector in generate.mjs and backingState in main.ts handle availability. The Beatles entry stores metadata only. A cleared recording would need a playback adapter, rights review and mobile playback tests before enabling.
- Original CSS artwork, procedural geometry, oscillator voices, noise and Copper are generated for this project. No third-party samples, models or font files. Three.js and RoomEnvironment ship under MIT, with notice in public/three-license.txt.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run assets:validate`, `npm run links:validate`, `npm run build`, `npx playwright install chromium firefox webkit`, then `npm run test:e2e`. Automated URL checks require network access and may be blocked by remote sites. The Chromium run refreshes qa/ screenshots. See BUILD_STATUS.md for results and outstanding review.

