# AryanOS — The browser is your computer

**Master implementation plan and rebuild prompt**
**Owner:** Aryan Singh | **Release target:** AryanOS 1.0
**Coding agent target:** Codex, using the user-selected “6.3 Astra / Medium” configuration if available. This document does not depend on a particular model name or entitlement.
**Content review:** 12 December 2026 | **Specification status:** ready for implementation, not an assertion that the software is already built.

> Boot into a retro-futuristic desktop. Open real apps. Explore real engineering projects. Play games. Write and run code. Make music. Everything lives inside one browser tab.

---

## 0. MASTER PROMPT — paste into Codex

You are the lead software architect, creative front-end engineer, browser runtime engineer, game developer, audio engineer, accessibility specialist and QA engineer for **AryanOS**, a fully interactive browser-based desktop environment and personal portfolio for Aryan Singh.

**This is a replacement, not an incremental restyle.** The previous ARYAN / SIDE A scrolling musical portfolio is superseded. Remove its active landing page, scrolling section choreography, automatic instrument morphing, soundtrack player, playlist, navigation structure and any obsolete styles or dependencies. Do not merely place a taskbar over the old site. The new root route is an OS desktop, not a vertical portfolio. The old design remains recoverable in Git. Reuse only demonstrably useful assets (licensed 3D geometry, note maps, sample engine, verified profile content, tests and deployment settings), after auditing them and adapting them to the new architecture. There must be no background music or playlist feature in the new application. Keep an explicit provenance record for every asset. No personal portrait, avatar or profile photo anywhere, including metadata previews.

### Mandatory working behavior

1. Start by inspecting the actual repository, Git status, branches, build scripts, lockfiles, existing assets, environment configuration and tests. Do not assume an empty workspace. Preserve unrelated changes, secrets and user files. Create an isolated rebuild branch or worktree; create a recovery checkpoint for tracked old application code. Never use `git reset --hard`, `git clean -fdx`, overwrite unrelated changes, delete `.git`, force-push or deploy publicly without authorization. Do not commit private files or secrets. Record the migration in `MIGRATION_REPORT.md`. Replace obsolete **application** source only after the new shell works. Do not treat this document as authorization to erase unrelated repositories.
2. Build AryanOS as a genuine desktop simulator: boot sequence, application launcher, taskbar, draggable/resizable windows, multitasking, focus/keyboard routing, virtual files, settings, desktop search, notifications, workspaces, system monitor and recovery options. No real OS/kernel claim; no access to the host filesystem unless a visitor explicitly imports/exports files through browser controls.
3. Create an original 1970s terminal-meets-modern Linux/Windows visual language. Warm phosphor green, amber, graphite, cream, sharp grids and tactile details. Include cinematic but skippable boot motion and an actual interactive 3D terminal/computer scene. The desktop must remain useful with all motion and WebGL disabled. Do not copy Windows branding, wallpapers, logos, exact icon assets or Linux distribution branding.
4. Implement all fourteen required games in §9; every one must be genuinely playable. Use deterministic pure rule engines where feasible, tests and local saves. No betting, payments, gambling, loot boxes, artificial engagement pressure, online account dependency or required matchmaking.
5. Build **Studio**, an actual 3D instrument app with five directly playable instruments: standard-tuned guitar, 88-key piano, drum kit, concert flute in C, and 10-hole Richter C diatonic harmonica. No dropdown for selecting individual notes or frets. Touch and click-drag across the geometry must produce the correct notes in real time. A keyboard-accessible alternative is mandatory. No song playback or background music.
6. Build **CodeLab**, an actual Python interpreter and C++ compiler/execution workbench. Use a browser Python runtime in a dedicated restricted execution environment and a properly isolated C++ execution service. Never run visitor programs on the web application's host process, with shell interpolation or access to secrets. Do not fake compiler results. If the configured C++ service is unavailable, show an honest status, preserve drafts, and document deployment requirements. Release is not feature-complete until C++ real execution is verified in the target deployment.
7. Build **Project Lab**, with interactive, truthful visualizers for Aryan's neural network, pystl, FreshGate, wearable research prototype, version control and Raunak. Clearly distinguish actual model inference, documented results, explanatory simulations and synthetic examples. Use verified portfolio facts in §6. Do not invent live metrics, endorsements, awards, model weights, employment, repository URLs or activity.
8. Provide ordinary HTML portfolio routes and direct navigation to About, Projects, Resume and Contact. Recruiters must reach any key information without boot animation, games, WebGL, audio, login or tutorial. The desktop is an optional experience, not a barrier.
9. Implement everything in vertical slices: working UI + domain logic + persistence + accessibility + tests + documentation per phase. Maintain `BUILD_STATUS.md`, `DECISIONS.md` and `QA_REPORT.md`. Use the phase gates in §18; work through them until done or a genuine blocker is documented. Keep main buildable. No giant untested rewrite. No TODO-only components, placeholder games, broken controls or fabricated successful test results.
10. Use the attached résumé and source URLs in §6. Do not publish the raw PDF if it contains a phone number or other private data; create an approved public résumé instead. Social links may open externally; do not load social tracking widgets, profile images or scrape login-protected pages. Do not publish private contact details beyond what the owner has explicitly approved. Never expose execution tokens or API keys in client bundles.

**Deliverable:** a working, deployment-ready repository with the full AryanOS website, not a proposal. Include a one-command local web start, isolated runner setup, reproducible model/sample asset pipeline, test commands, deployment instructions, public profile manifest, licenses and a realistic feature checklist. Run actual tests and inspect screenshots in desktop and mobile sizes. Finish with an exact report of implemented features, test evidence, known limitations and remaining operational setup. Do not claim zero bugs, perfect benchmark results or a guaranteed award. Prefer an honest working implementation to unsupported claims.

Use the following specification as the contract. If a dependency or browser API changes, verify its official documentation, pin a compatible version, record the decision and preserve the intended functionality. Work autonomously on reversible implementation choices. Do not add unrelated services or make destructive changes beyond this scope.

---

## 1. Product definition and scope

AryanOS is a single-user, local-first desktop environment implemented in web technologies. It simulates the interaction patterns of an OS; it is not an operating system, virtual machine, host terminal, remote administration tool or Linux distribution. Apps share a controlled internal virtual filesystem (VFS), a command registry, a window manager and theme tokens. Arbitrary user code cannot inherit those privileges. A guest can explore without account creation, and user-created data persists in the browser. Clearing site data may erase it; offer explicit export/import.

### Experience promise

- **First ten seconds:** recognize a beautiful desktop, understand how to navigate, and see a direct route to Aryan's work. First visit: short, skippable boot, then the welcome window. Returning visit: immediate desktop restore (optional brief boot replay).
- **First minute:** open a project, play a note, run a Python example or start a game. Everything behaves predictably as in a real desktop.
- **Extended exploration:** multitask, use keyboard shortcuts, save source files, switch workspaces, learn from interactive simulations, compose a short original musical idea, customize the system and return later.
- **Recruiter mode:** a fast reading experience with project links, scope, technologies, measured results and roles; printable and indexable. No gameplay required.

### Scope tiers (do not confuse implementation order with optionality)

| Tier | Scope | Completion definition |
|---|---|---|
| Core release | Desktop/window manager, shell, VFS, portfolio, settings, search, notifications, responsive shell, all 14 games, 5 playable 3D instruments, CodeLab Python + C++, all 6 project lab experiences | All acceptance tests in applicable sections pass; real runner deployed |
| Signature polish | 3D boot terminal, animated wallpaper, window overview, task monitor, Studio recording/looping, PWA caching, keyboard shortcuts, system-wide file opening, accessible fallbacks | Functional, measured, integrated, not just decoration |
| Optional extensions | Extra games, Web MIDI, timeline editor, WebGPU, additional workspaces, app themes, original procedural screensavers | Only after core is complete and stable; document optional status |
| Excluded | Old scrolling site and soundtrack, real OS/kernel, arbitrary browser navigation/proxy, real host shell, paid services by default, invasive tracking, mandatory accounts | No stubs implying these exist |

### Success criteria

- Browser refresh preserves settings, supported window layout, VFS and game saves.
- Open a code editor, a game and Studio simultaneously; focus and audio are correct and background rendering is bounded.
- All 14 games have win/loss or completion semantics, reset, instructions and tests. No external game iframe or third-party game clone assets.
- All 5 instruments have direct geometry-based input, precise note mapping, audio output, touch and keyboard modes, and release events that cannot get stuck.
- Python executes user-edited code, C++ compiles and executes user-edited standard programs with actual diagnostics; timeouts and cancellation work.
- The full résumé is readable without pictures, the public download is sanitized, and claims have a source.
- Core portfolio works with JavaScript disabled (or static route rendered at build), reduced motion, muted audio, and WebGL failure.
- A browser simulator's limitations are explicit in About/System Info and Help.

## 2. Visual identity — 1977 imagined by a modern Linux designer

### Art direction

Take the industrial honesty of a 1970s text terminal, contemporary Linux desktop ergonomics (GNOME/KDE-inspired window behavior and overview), and familiar Windows-style taskbar/snap affordances. Combine them into an original design language. The 3D objects should look manufactured, with screws, anodized metal, subtle wear, physical keyboard travel, carefully placed emissive phosphor and directional lights. The UI should look like a finished product, not a hacker movie, not a UI kit, not a copied Windows screenshot.

**Naming system:** AryanOS / build `1.0.0` / desktop shell `Phosphor` / app launcher `Programs` / filesystem `Home` / terminal `Console` / compiler `CodeLab` / games `Arcade` / music `Studio` / project demonstrations `Project Lab` / profile `About Aryan`. These are internal branding suggestions; use them consistently. Tagline: “A desktop for curiosity.” Alternative: “Systems. Software. Sound.”

| Token | Dark (Phosphor) | Light (Paper Terminal) | Usage |
|---|---|---|---|
| canvas | `#101512` | `#EAE7DA` | desktop backdrop |
| surface | `#18201B` | `#F7F3E6` | window bodies |
| surface2 | `#212B24` | `#DEDCCE` | menus, secondary panes |
| text | `#E3E9DA` | `#17231C` | primary copy |
| muted | `#9BAA9B` | `#4F6255` | secondary copy; verify contrast |
| accent | `#9BE8A6` | `#205C36` | selection, focus, action |
| amber | `#E6B56C` | `#805019` | warning/secondary accent |
| error | `#FF9C91` | `#9E2F28` | real errors |
| border | `#384A3D` | `#9CA79A` | structure |

Use solid fills and subtle material shading; avoid generic purple gradients, giant glass cards, gratuitous neon and rainbow shadows. Keep borders 1px; window corners 6–10px, controls 4–6px. 4/8px grid; dense desktop but comfortable mobile. Use self-hosted licensed fonts: IBM Plex Mono for command lines and technical labels; IBM Plex Sans or similar for body; optional licensed pixel/bitmap face for boot only. Keep reading text >= 14–16 CSS px; touch targets >= 44px where possible. Test actual contrast (WCAG AA) rather than relying on palette assumptions.

### Desktop composition

```text
┌─────────────────────────────────────────────────────────────────┐
│ ARYAN OS     Workspace 1 · 2      [search]    audio  time   ⚙    │
│                                                                 │
│ [About]  [Projects]   ┌──────────── Project Lab ──────── _ □ × ┐ │
│ [Resume] [CodeLab]    │  784 → 128 → 10                         │ │
│ [Arcade] [Studio]     │  interactive network / digit canvas   │ │
│ [Home]   [Console]    │  source / demo status                 │ │
│                       └───────────────────────────────────────┘ │
│                     subtle animated 3D wallpaper                │
│ [Programs] [Files] [Console] [Studio •]  [Project Lab •] [Tray] │
└─────────────────────────────────────────────────────────────────┘
```

On desktop use compact top system bar and bottom taskbar; do not duplicate every control. Desktop wallpaper can be an original wireframe terrain or an isometric miniature terminal with low-cost motion. Icons are original simplified line/solid vector illustrations, with text labels. Default icons prioritize About, Projects, Resume, CodeLab, Arcade, Studio and Home. Clock is actual visitor local time using Intl formatting; CPU/RAM readings must be application metrics, not fake host telemetry.

### Boot and motion design

- First paint includes accessible Skip/Enter desktop link and direct portfolio link. Never trap a visitor in a boot sequence.
- Optional 3D retro terminal: camera starts at a three-quarter angle, CRT powers on with a soft emissive fade, keycap/logo resolves, camera approaches screen and crossfades into real DOM desktop. Model via Blender or authored procedural geometry, actual perspective and raycastable controls. Clicking its power button can skip directly to desktop. Render asset after UI ready, not before. If slow, skip 3D entirely.
- Boot console prints short real initialization milestones (registry loaded, storage checked, desktop mounted); don't fake network/security messages or use misleading hardware specs. 1.4–2.2 s design target, never wait artificially for the full sequence when skipped. No fast flashing or flicker. Text remains readable without scanlines; effect toggle defaults subtle/off under reduced motion.
- Windows open from launcher origin with 120–180 ms scale/opacity; close 100–140 ms; snapping uses outline preview and decisive transition. Prefer transform/opacity; disable motion while dragging. Workspace switch translates desktop layer once, overview smoothly arranges windows. Motion preference instantly updates transitions.
- Screen saver only as an opt-in preview or idle mode with explicit enable, never interrupts games/code/audio or hides important work. Original vector starfield, Lissajous, ASCII wave or wireframe cube; Escape exits. No artificial waiting or forced audio.
- Never animate every element independently; use a coherent easing curve, motion budget and animation ownership. No vertical scroll-driven portfolio or instrument morph in the desktop. Internal windows can scroll normally.

## 3. Chosen technology stack and architecture

| Layer | Primary choice | Reason / fallback |
|---|---|---|
| App | React + TypeScript strict + Vite | Lightweight client shell; prerender separate static HTML portfolio routes; no framework complexity required |
| Router | React Router (history mode) | Desktop deep links + conventional pages; configure hosting rewrites without swallowing static portfolio pages |
| Styling | CSS custom properties, CSS Modules, small utility layer | Predictable scoped themes; no framework-specific look |
| UI | Radix primitives where useful, original icons via Lucide/custom SVG | Dialog/focus/popover semantics; license audit |
| State | Zustand + typed selectors | Small desktop stores; use pure reducers/domain functions for game rules |
| Motion | Motion for React + CSS transforms | Window transitions; avoid giant scroll animation stack |
| 3D | Three.js, React Three Fiber, Drei | Real geometry, raycasting, declarative lifecycle; 2D accessible fallback |
| Assets | Blender + glTF/GLB, Meshopt or Draco as measured, KTX2 textures when useful | Optimized local models; authored procedural backup |
| Audio | Web Audio API, optional Tone.js for transport only | Exact note handling, voice management and low latency; no commercial track playback |
| Data | IndexedDB via Dexie; localStorage tiny bootstrap flags only | Local-first documents/saves; versioned migrations |
| Editor | Monaco lazy loaded; textarea fallback | Familiar editing, language highlighting, diagnostics |
| Console | xterm.js or accessible line input/output | Virtual commands only; escape sanitization; terminal not host shell |
| Python | Pyodide in restricted worker environment, pinned local runtime | Genuine CPython/WASM, worker cancellation; no unrestricted bridge to application APIs |
| C++ | Isolated execution runner with self-hosted Judge0/Piston or authorized equivalent via server broker | Actual compiler, not fake output; no free public API assumption |
| Visualizers | Canvas/SVG for diagrams, React Flow optional, R3F for selected 3D views, workers for ML/algorithms | Use the lightest renderer that faithfully shows data |
| Games | TypeScript pure engines + DOM/Canvas 2D, chess library if added | Correctness first, deterministic replay, low GPU demand |
| Testing | Vitest, Testing Library, Playwright, axe-core | Domain, integration, browser and accessibility verification |
| Deployment | Static web host (e.g. Vercel) + separate hardened runner service | Frontend independent; never deploy compiler container into a regular serverless UI handler |
| Packaging | PWA manifest and versioned service worker after core | Offline desktop and local apps; compiler availability clearly indicated |

Use a currently supported Node LTS and pnpm (or existing package manager if compatible), lockfile, `.nvmrc`, `engines`, CI and dependency audit. Do not pin imagined future versions; resolve official releases at implementation, verify peer dependencies (React/R3F major versions in particular), record exact versions. Prefer no server database/account service for v1. Python bundles and 3D assets are lazy, not part of initial shell. Use cross-origin restrictions deliberately; no blanket insecure flags to make libraries work.

### System boundaries

```mermaid
flowchart TD
  UI[Desktop shell and static portfolio] --> WM[Window manager / app registry]
  WM --> Apps[Trusted first-party apps]
  Apps --> VFS[Virtual filesystem capability API]
  Apps --> Bus[Typed desktop event bus]
  VFS --> DB[(IndexedDB)]
  Apps --> Audio[Audio service]
  Apps --> Games[Pure game engines]
  Apps --> Lab[Project Lab workers]
  Apps --> Editor[CodeLab broker client]
  Editor --> Py[Restricted Python worker environment]
  Editor --> API[Server-side C++ broker]
  API --> Isolate[Disposable isolated execution environment]
  Isolate --> API
```

Main thread owns shell, trusted UI and app capabilities. Worker boundaries isolate expensive jobs; a Worker alone is not a security boundary for arbitrary code. Use separate origin/site or sandboxed opaque-origin execution frame, strict policy, no credentials, no app IndexedDB or API tokens for Python runtime; expose only validated message contracts. C++ uses a separate hardened execution environment. No plugin executes arbitrary visitor JavaScript in the shell origin. Trusted app registry is compiled in; never install remote scripts via the virtual package manager.

### Proposed repository layout

```text
aryanos/
  apps/
    web/
      src/
        main.tsx
        routes/{DesktopRoute,PortfolioRoute,ProjectRoute,ResumeRoute,ContactRoute}.tsx
        shell/{Desktop,WindowFrame,Taskbar,TopBar,Launcher,Overview,Tray,ContextMenu}/
        core/{app-registry,window-manager,focus,commands,event-bus,capabilities,shortcuts}/
        services/{vfs,storage,settings,notifications,audio,assets,runner,metrics}/
        apps/
          about/ projects/ resume/ contact/ home/ console/ settings/ monitor/
          arcade/ studio/ codelab/ project-lab/ notes/ calculator/ gallery/ help/
        games/{solitaire,2048,ludo,snakes-ladders,tictactoe,connect-four,
               minesweeper,snake,falling-blocks,sudoku,pong,breakout,memory,checkers}/
        studio/{engine,notes,input,models,transport,recording,accessibility}/
        labs/{neural-network,pystl,freshgate,fog,version-control,raunak,algorithms}/
        workers/{ml.worker,algorithm.worker}/
        content/{profile,projects,achievements,experience,source-ledger}.ts
        styles/ components/ hooks/ tests/
      public/{icons,fonts,models,samples,portfolio,manifest.webmanifest}/
      scripts/{prerender,generate-icons,verify-content}.ts
    python-sandbox/   # separate deployment origin, minimal runtime protocol
    runner-broker/    # separate service, never exposes upstream credentials
  packages/
    contracts/        # schemas, IPC, project and file types
    game-engines/     # pure and tested if shared
    music-theory/     # pure mappings and pitch tests
  tools/{blender,weights-export,asset-validation}/
  infra/{runner,compose,security,deploy}/
  docs/{architecture,security,accessibility,assets,content,testing}/
  tests/e2e/
  README.md BUILD_STATUS.md MIGRATION_REPORT.md DECISIONS.md QA_REPORT.md
  LICENSE THIRD_PARTY_NOTICES.md .env.example pnpm-workspace.yaml
```

Adapt directory names to existing repository constraints; maintain boundaries. Avoid unnecessary packages with only one consumer. Use an app registry with lazy imports; no eager import of Monaco, Pyodide, audio samples or GLB from barrel files. Avoid singleton leaks across tests.

## 4. Desktop kernel, window manager and interaction contract

### Application registry and lifecycle

```ts
type AppId = 'about'|'projects'|'resume'|'contact'|'home'|'console'|'settings'|
  'monitor'|'arcade'|'studio'|'codelab'|'project-lab'|'notes'|'calculator'|
  'gallery'|'help';
interface AppManifest {
  id: AppId; title: string; icon: string; keywords: string[];
  load: () => Promise<{default: React.ComponentType<AppProps>}>;
  singleton: boolean; minWidth: number; minHeight: number;
  defaultWidth: number; defaultHeight: number;
  supportedExtensions?: string[]; capabilities: readonly Capability[];
}
interface WindowState {
  id: string; appId: AppId; title: string; workspaceId: string;
  bounds: {x:number;y:number;width:number;height:number};
  restoreBounds?: WindowState['bounds'];
  mode: 'normal'|'minimized'|'maximized'|'snap-left'|'snap-right';
  z: number; launchedAt: number; args?: Record<string,unknown>;
}
```

Runtime component state is not blindly persisted. Apps own versioned save/restore methods where required; serialized `args` must be schema-validated and contain no arbitrary executable content. Singleton default: settings, Studio, arcade hub, monitor; multi-instance: notes, code files, project detail, games if tested. App-level error boundary with Retry / Close / Copy diagnostic (no secrets). Opening an already-running singleton focuses/restores it instead of duplicating.

### Window manager

- Store one focused window per active workspace; monotonic z-order with normalization; minimized windows excluded. Modal/launcher priority separate from normal windows; no unbounded z-index wars.
- Title bar pointer capture: start drag only primary pointer; preserve grab offset, clamp title bar reachable to work area; rAF updates transform during drag, commit final bounds to store on end. Use pointercancel/lostpointercapture cleanup. Resist accidental drag while selecting text inside content. Double-click title bar toggles maximize; restore exact prior bounds. On move from maximized restore under pointer proportionally.
- Eight resize handles with minimum sizes and viewport limits; appropriate cursor; no dragging on content. Snap left/right when entering 24px edge zone, preview overlay, commit on drop; top maximize. Keyboard alternatives in window menu. Optional quadrant snapping only after half snapping works.
- Maximize uses usable rectangle excluding top/bottom bars; desktop resize clamps old bounds; zoom/browser resize and mobile orientation update safely. Restore invalid geometry after schema changes. On phones use full-screen app sheets with back-to-desktop/task switch; no unusable miniature draggable windows. On tablets adapt to usable area and input, not just UA.
- Minimize hides interactive content from focus; app lifecycle `active`, `visible`, `minimized`, `closed`, `workspace-hidden`. Pause game loops, R3F and nonessential animations when hidden; audio note release on minimize. Explicit recording/background audio only if user starts it, with tray stop button. Close prompts only for unsaved edits that actually need saving. Close stops workers, listeners, timers, audio and pointer capture; dispose GL resources when appropriate.
- Taskbar: pinned apps + running markers; click active window to minimize, click inactive to focus, click minimized to restore. Multiple windows popover, close from context menu. Overflow menu on narrow screens. Workspace switching retains windows without hiding active audio state.
- Desktop selection rectangle and icon rearrangement optional polish; required context menu includes Open, New note, Settings, Refresh desktop (refresh app state, not page), Show desktop. No disabled fake menu entries. Desktop icons open with double-click or Enter; single click selects, mobile tap opens; discoverable hints.
- Overview (Expose-like): shortcut and button, tiles of windows with title/close, not expensive live screenshots; choose to focus. Four workspaces named Work, Play, Studio, Lab by default; allow rename and move window. No lost windows.

### Focus and keyboard routing

Use a central shortcut registry with scope, conflict detection and remapping where practical. Never intercept browser/system reserved shortcuts (Ctrl+L, Ctrl+T, Ctrl+W, etc.). Provide alternatives for browser Alt+Tab/Meta conflicts. Suggested shell defaults: `Ctrl+K` search when not intercepted by browser/editor, `Alt+Shift+Space` launcher, `Alt+Shift+Tab` internal switcher, `Alt+Shift+D` show desktop, `Alt+Shift+1..4` workspace. All have visible button alternatives. Escape closes top overlay, releases musical notes, stops drag or exits preview; don't globally stop code or games without scope. Editor/game/Studio shortcuts work only when focused. On blur/visibilitychange release held input. Restore focus after modal close; use proper accessible roles rather than marking the entire site `role=application`.

### Desktop services

- Command palette indexes apps, approved projects, virtual filenames, settings and safe commands; debounced local fuzzy search with keyboard selection, no network. Show category and action; external links clearly marked. No indexing of secret source files into telemetry.
- Notification center stores bounded local notifications (compile result, saved file, completed game, recording saved), dismiss/clear, muted in Do Not Disturb. Use polite live region, don't interrupt gameplay. No push notification permission requested by default.
- Tray: real clock/date, volume/mute, reduced motion, theme, storage health, runner availability, open system monitor, session controls. Restart desktop means controlled local app reset, not host reboot. Reset preferences vs erase local data must be separate and confirmed with export option.
- System monitor: list AryanOS app instances, elapsed uptime, worker status, measured frame timings, local storage estimate and note voice count. `navigator.storage.estimate` approximate; show unavailable if unsupported. Do not label JS heap/worker counts as OS CPU/RAM. End task closes only that app after confirmation if dirty. No host process list.

## 5. Local virtual filesystem, console, settings and utilities

### VFS

Root is virtual, not `/` on the visitor's device. Seed a read-only `/system` and `/portfolio` plus writable `/home/guest/{Desktop,Documents,Code,Music,GameSaves,Downloads}` and `/trash`. Display labels in file manager, store stable node IDs. Normalize slash paths, reject `..` escapes, NUL, control chars, empty invalid names and cross-capability access. Resolve against IDs/parent nodes; enforce unique sibling names, prevent moving a folder into its descendants. Preserve case-sensitive names consistently and explain behavior. No symlinks in v1. Use transactions for move/delete/rename; soft delete into Trash with original parent reference, restore collision handling, permanent delete confirmation. No invisible destructive auto-cleanup.

```ts
interface VfsNode { id:string; parentId:string|null; name:string;
  kind:'file'|'dir'; mime?:string; blobId?:string; bytes:number;
  createdAt:number; updatedAt:number; readonly:boolean; revision:number; }
interface FileService {
  list(dirId:string):Promise<VfsNode[]>; read(id:string):Promise<Blob>;
  write(id:string, data:Blob, expectedRevision:number):Promise<VfsNode>;
  create(parentId:string,name:string,kind:'file'|'dir'):Promise<VfsNode>;
  move(id:string,parentId:string,newName?:string):Promise<void>;
  trash(id:string):Promise<void>; restore(id:string):Promise<void>;
}
```

Persist nodes/blobs separately, app settings, window sessions, game states, music takes and code projects in IndexedDB. Version schema and seed idempotently; run migrations before restore, keep backup/export option. LocalStorage only theme/bootstrap. Handle quota errors and private browsing with session-only fallback banner. Target max import 10 MB/file, 50 MB total writable soft quota initially, configurable; never claim infinite disk. Explicit import via picker/drop; show name, size and type; no automatic folder access or external execution. Preview text/images/PDF only via safe renderer or download; HTML as text, not injected markup. Revoke object URLs. Export ZIP of user-created files + manifest with validation on import (file count/expanded size/path limits; no executable imports). Multi-tab state via BroadcastChannel for notifications/revision invalidation; avoid cross-tab overwrites by optimistic revision checks. Back up before migrating old portfolio-specific IndexedDB; isolate namespace `aryanos-v1` and don't delete old app data automatically.

### Home file manager

Sidebar locations, breadcrumb, path input, list/grid views, sort/filter, multi-select, rename, folder create, copy/paste internal nodes, import/export, Trash restore, context menu, status bar. Double click opens correct registered app: `.py/.cpp/.h/.txt/.md` in CodeLab/Notes, `.arysong.json` in Studio, `.json` as text or validated game save only through appropriate import, public portfolio items in project reader. No arbitrary file execution. File associations typed in registry. File explorer can open saved code and Studio takes; CodeLab saves directly into Home. Test circular moves, concurrent revisions, read-only enforcement, duplicate names, quota, export round trip.

### Console (virtual shell)

Terminal looks like green phosphor but has readable line spacing, copy/select and an accessible plain-text mode. Prompt `guest@aryanos:~$`. Use a tokenizer supporting whitespace, simple quoted strings and escaped quote handling; no eval, shell substitution, real pipes/redirection or OS commands by default. Unknown commands return suggestion + `help`. Commands execute through a typed registry with capability checks, return plain text or safe structured output. Max input/history/output bounded. History arrows, Tab completion, Ctrl+C clears current command/cancels associated job only, Ctrl+L clears screen where browser allows; provide buttons. Never render untrusted ANSI escapes that can spoof UI or activate links; sanitize output. No external network commands or real `sudo`.

| Command | Real behavior inside AryanOS |
|---|---|
| `help [command]`, `man`, `clear`, `history` | Command reference, display and local history |
| `whoami`, `uname`, `neofetch`, `date`, `uptime` | Guest identity and actual app version/time, explicitly simulated environment |
| `pwd`, `ls`, `cd`, `cat`, `mkdir`, `touch`, `mv`, `cp`, `rm` | VFS only; rm moves to trash, protects read-only nodes |
| `open <app-or-file>`, `apps`, `projects`, `resume`, `about`, `contact` | Launch actual windows and portfolio content |
| `python <file>`, `cpp <file>` | Submit validated VFS file through CodeLab; report status and real output; not host commands |
| `game <id>`, `studio [instrument]`, `lab <id>` | Launch correct local app |
| `theme phosphor`, `theme paper`, `volume 0..100`, `mute`, `workspace <n>` | Change actual settings |
| `ps`, `top`, `kill <app-instance>` | AryanOS app instance monitor and close request only |
| `echo`, `calc`, `export` | Plain output, safe calculator parser, explicit export UI |

Document unsupported commands rather than faking Linux. Easter eggs: `fortune` (original curated engineering quotes/tips), `cowsay` (original ASCII art), `credits` (licenses), `matrix` (optional original ASCII animation with reduced-motion fallback). No malicious command simulations or misleading security alerts.

### Utilities

- **Notes:** plain text/Markdown editing + safe sanitized preview, autosave, search, rename and export, undo/redo. No raw HTML execution; warn before replacing dirty buffer.
- **Calculator:** arithmetic, parentheses, exponent, trig degree/radian mode, history; parser (not eval), divide by zero/overflow/errors; programmer binary/hex view with bounded integer arithmetic. Keyboard and touch.
- **Gallery:** preview only owner-approved project images and diagrams; no user portrait; show descriptive text and source/license, empty state if none. User imports remain local.
- **Help/Welcome:** quick actions, tour (nonmodal, skippable), keyboard shortcuts, app explanations, limitations and privacy controls. Show version and changelog sourced from actual releases.
- **Settings:** theme, contrast, reduced motion (system default + explicit opt out/override), scale/density, wallpaper, icon size, volume, sound effects opt-in (not music), time format, accessibility, storage/export/reset, session restore, offline status and execution service indicator. Persist immediately; reset only preferences after confirmation. No system-wide permission requests.

## 6. Portfolio source of truth and exact content

Use the supplied `Aryan Singh Resume(2).pdf` as primary source for education, roles, achievements and claimed metrics; extract links embedded in the PDF. Verified GitHub profile and repositories support project identities. LinkedIn profile URL is supplied and indexed public snippets corroborate the Roboforge runner-up/TinyML collaboration, but the full page could not be opened; X likewise could not be opened. Do not manufacture their bios/posts, follower counts or private information. Store links as provided. Treat résumé claims as owner-reported, not independent certifications. Prefer current résumé over older college details. Preserve source IDs and checked date in each project. Use new facts only after verification/owner approval.

### Public profile manifest (content, not invented biography)

- Name: **Aryan Singh**. Suggested public headline: **Computer Science student | AI/ML and low-latency systems | Open-source developer**. GitHub bio supports interests in AI/ML and low-latency systems.
- Education: Maharaja Surajmal Institute of Technology (GGSIPU), Delhi, India — B.Tech Computer Science and Engineering, Aug 2025 – May 2029 (expected). CGPA 9.3/10 (résumé snapshot). Coursework: Data Structures & Algorithms, OOPS, Discrete Mathematics, Digital Logic.
- About copy (editable): “I'm Aryan Singh, a computer science student interested in AI/ML, low-latency systems and open-source software. I enjoy building projects that connect software engineering with practical problems, and I also work with music and video.” No self-awarded expert titles.
- GitHub: https://github.com/Aryan47-bit
- LinkedIn: https://www.linkedin.com/in/aryan-withonea/
- X: https://x.com/AryanWithOneA
- LeetCode (embedded PDF link): https://leetcode.com/u/AryanSingh2007/ (link extracted, not independently verified).
- Contact email supplied by owner: `[private email withheld]`; include in editable configuration and only render/publicly export after owner approves. Provide social contact links by default. No phone number, home address, school contact data, birthday, profile photos, or unapproved personal details. Do not embed raw résumé with phone number. Generate a sanitized print-ready resume view and optional PDF from public manifest. Review personal fields before public deployment.

### Project catalog

| ID / project | Role and résumé-backed details | Link |
|---|---|---|
| `pystl` | Open-source Python bindings to C++ int32 vector, ordered map and flat hash map; zero-copy NumPy views, batch parallelism, GIL release, radix sort; published as pystl-cpp. 100k batched hash lookups 0.38 ms vs 5.46 ms Python dict (14.2× résumé); peak memory 9.72 MB vs 20.01 MB for 500k pairs. | https://github.com/Aryan47-bit/pystl · https://pypi.org/project/pystl-cpp/ |
| `freshgate` | Co-developed evidence-based verification of time-sensitive AI claims; implemented scheduled checks, automated email reports, MongoDB-backed replay; collaborated on configurable evidence policies and OpenAI-compatible gateway. Python, FastAPI, Tavily, Bifrost, MongoDB. | https://github.com/Aarush-300/FreshGate |
| `fog` | Led development of 1,669-parameter temporal CNN using accelerometer input, patient-level dataset splits; 9 KB INT8 model on ESP32, reported 7.5–8.5 ms inference; smoothing and hysteresis; ~70% event-level recall, fewer than 30 false alarms/hour on evaluation data. Research prototype only. PyTorch, TFLite Micro, ESP32. | https://github.com/Aryan47-bit/Parkinsons-FoG-Detection |
| `vcs` | Git-inspired local CLI, content-addressed file storage, hash-linked commits, deduplication, multi-file checkout; C linked-list undo/redo; C/C++17/CMake. GitHub describes FNV-1a blob storage and several prototypes. | https://github.com/Aryan47-bit/Local-Version-Control-System |
| `neural-network` | 784–128–10 MNIST classifier from scratch using Python/NumPy, ReLU, softmax, vectorized backprop; ~92% training and testing accuracy as résumé reports (verify exact split/weights before inference claims). GitHub describes He initialization. | https://github.com/Aryan47-bit/Neural-Network-from-Numpy |
| `raunak` | Built and deployed official Raunak 2026 festival website in college leadership role. Do not infer framework, traffic, event size or contribution beyond verified evidence. | https://raunakmsit.vercel.app/ (PDF link, verify availability before showing live status) |

pystl technical caution: supplied résumé lists C++20, while PyPI description/build requirements say C++17. Use “C++, Python, nanobind, OpenMP, CMake” publicly until actual revision and CMake flags are verified; document discrepancy. PyPI benchmark supports 14.24× for batched lookups and 2.06× memory ratio; single-key FFI lookups are slower (12.48 vs 5.24 ms). Fixed int32 domain and zero-copy view lifetime limitations are important. Do not claim all operations are faster, and do not equate browser demo timings with native benchmarks.

### Achievements

- 2nd place out of 100+ teams — Hardware Track, Roboforge 2026 (FoG wearable).
- 3rd place out of 1000+ participants — Tavily Track, Global AI Hackathon, Geek Room (FreshGate); presented on live YouTube broadcast. Distinguish participants from teams; do not claim overall event third place.
- 1st place out of 10+ teams — Pedal Playground ’25, NSUT; built distortion guitar pedal schematic from scratch. LinkedIn search snippet mentions a 2026 day involving events, so do not reinterpret award date; retain résumé wording and flag year for owner verification if adding a date timeline.
- Solved 100+ DSA problems in C++ on LeetCode (résumé snapshot, not live counter).

### Experience and skills

- Departmental Head — eCell MSIT (Design), Octave MSIT (Events), LOOM MSIT (Videography), 2026–Present. Led design, event execution and videography teams; built and deployed Raunak 2026 festival website.
- Freelance Video Editor, 2022–Present. Client videos, montages, branding content using Premiere Pro, Vegas Pro, After Effects. No client names/counts or testimonials without permission.
- Head Boy — Bal Bhavan Public School, Mayur Vihar, 2024–2025. Led student council activities, represented student body, coordinated intra/inter-school events. Keep school details as optional public résumé content; no additional school/location information.
- Languages: C++, C, Python, JavaScript. Web/backend/API: FastAPI, MongoDB, Tavily, Bifrost, HTML/CSS. Libraries: nanobind, OpenMP, NumPy, PyTorch, Pandas, Matplotlib. Tools: Git, GitHub, CMake, Linux, Vercel. Media: Premiere Pro, Sony Vegas Pro, After Effects, Canva, Photoshop. No skill percentages, fake certificates, artificial endorsements.

### Portfolio UI and structured content

Define `Profile`, `Project`, `Metric`, `Achievement`, `Role`, `Source` types with validated content. Project has `id`, title, summary, role, problem, approach, technologies, metrics (value/unit/baseline/context/source), caveats, links, demo kind, `updatedAt`, `sources`. Use one content manifest for desktop apps, search, static HTML and print. Profile app has About, Education, Skills, Experience, Achievements. Projects app is file-explorer-inspired catalog, list/grid toggle, search and filters, detail pane and “Open in Project Lab”. Resume opens readable HTML, print/download approved public version. Contact shows external links and optional copy email/mailto only if approved; no mandatory form/backend. GitHub activity optional fetch public metadata with cache and clear timestamp; fallback to static verified links; no fabricated green contribution charts. No third-party embedded social widgets.

Direct routes `/portfolio`, `/projects`, `/projects/:id`, `/resume`, `/contact`; generated HTML from same manifest with metadata, semantic headings, canonical URLs, sitemap, Open Graph original AryanOS icon/wallpaper (no portrait). Use `/desktop?app=project-lab&project=neural-network` or equivalent allowlisted deep links. Unknown IDs show safe 404 and link to projects. Browser back/forward behaves naturally; don't push history on each window move. Root desktop includes persistent “Quick portfolio” action. Print styles remove taskbar/window borders and preserve project context. Verify no dead links; network failure never prevents local reading.

---
## 7. Project Lab — turn the résumé into working demonstrations

This is the signature engineering app, not a dashboard with decorative animations. Every lab should have three tabs: **Experiment** (interactive), **How it works** (architecture and limitations), and **Source** (real repo, documented metrics, revision if known). A small status tag must identify `Real local inference`, `Measured in this browser`, `Documented benchmark`, `Illustrative simulation`, or `Offline example` as appropriate. Never confuse these. Open each lab from Projects, launcher search, or terminal. Maintain educational value without requiring a backend. Provide text equivalents for diagrams and control labels. Save experiment parameters locally only if explicitly saved.

### 7.1 Neural Network Lab: draw a digit, inspect the computation

Implement the documented 784–128–10 architecture. UI: left 28×28 drawing canvas scaled with nearest-neighbor pixel display; center real-time 3D or SVG network with input image, hidden activations and output nodes; right logits/probabilities bar chart and prediction. Controls: clear, load a bundled licensed example, predict, pause/step forward pass, toggle hidden activation heatmap, inspect weights. Pointer brush interpolates paths, supports touch, keyboard-accessible cell editing/example buttons. Don't attempt to draw 100k individual edges: group inputs by grid patches, display 128 hidden nodes selectively, use instanced points/sparse edges in 3D, expose exact numerical matrix slices in inspector. Animate signal movement after actual computation, not random particles implying inference.

**Model acquisition gate:** inspect repo for weights, preprocessing, training split, array orientation, license, exact normalization and model revision. If compatible trained weights are available, export to deterministic typed arrays or JSON manifest + binary little-endian float32 assets, checksum and test against original NumPy reference outputs. If absent, train a reproducible equivalent architecture on legitimately sourced MNIST in a separate documented script, with pinned seed and train/validation/test splits, or use a clearly labeled toy model until trained weights are produced. Never label new weights as the original project or copy résumé accuracy onto them. Do not infer performance from training only. Include `model-card.md`, metrics computed on held-out data, source commit, dataset license, exact preprocessing, weight hash and test vectors. Training runs offline/build time, not required on visitor devices. If no model is available, prediction UI must say “Demo weights unavailable”; release lab still offers actual toy forward pass and documented original architecture; genuine MNIST inference is a final acceptance gate.

Math reference for row-vector conventions (match repo orientation):

```text
x: shape (1,784), W1: (784,128), b1: (128)
z1 = x W1 + b1
h = max(z1,0)
W2: (128,10), b2: (10)
z2 = h W2 + b2
p[i] = exp(z2[i] - max(z2)) / sum_j exp(z2[j] - max(z2))
prediction = argmax(p)
```

Model input needs correct inversion/normalization, optional crop/center/resize if documented and verified against reference. Don't silently change normalization for nice-looking results. Reject nonfinite values, check tensor lengths and probability sums. Execute in a worker with typed arrays, cancel stale predictions by generation ID; don't animate until response belongs to current drawing. Confidence is model probability, not calibrated truth. Show errors and low confidence naturally. Add “Backprop sandbox” with separate small trainable 2→4→2 toy network, gradient flow, learning rate slider, loss chart, single training step; use seeded simple dataset, numeric gradient check, actual update equations; do not claim original MNIST network retrained on visitor drawing.

Acceptance: exact shapes, stable softmax sum ~1, reference outputs within documented tolerance (e.g. 1e-4 where applicable), known image tests, clear cancels pending inference, source attribution visible, no invented accuracy. 3D fallback retains matrix/activation information. Test keyboard operation of example and inspect controls.

### 7.2 pystl Lab: performance and memory you can see

Tabs: recorded benchmarks, data structures and live algorithm demo. Visualize contiguous vector allocation and zero-copy view aliasing; balanced ordered map as red-black tree concept (don't invent exact native rotations unless implementing/reference verified); flat hash table probe paths with insertion and collision behavior. Interactive sliders for number of illustrated entries and batch size, highlight read/write and memory cells. Exact displayed benchmark data (documented, not measured locally):

| Workload | Python baseline | pystl | Interpretation |
|---|---:|---:|---|
| 100k batched hash lookups | 5.46 ms | 0.38 ms | 14.24× in published environment |
| Peak RAM, 500k pairs | 20.01 MB | 9.72 MB | ~2.06× baseline / pystl |
| 100k single-key FFI lookups | 5.24 ms | 12.48 ms | scalar FFI overhead; not universally faster |

Show published benchmark environment from package docs if verified; do not label ratios universal. Add genuine JavaScript micro-demo comparing a clearly identified typed-array operation with ordinary JS array operation under the same browser, warmup/repeat/median; results labeled JS only, not native C++/Python. Optional actual native benchmark through preapproved runner task (not available in public arbitrary-code environment by default); if implemented, use exact code/revision and actual output. Don't fake dynamic benchmarks by scaling static bars. Add memory diagram showing object vs contiguous primitive representation (schematic not exact bytes), and warning about invalidated zero-copy views after reallocation. Buttons: View repo, PyPI, Copy install command (display `pip install pystl-cpp` as docs, not automatically install native extension in browser Python). Show int32 limitation.

### 7.3 FreshGate Lab: inspect a claim's evidence lifecycle

Graph stages: claim input → evidence retrieval → source normalization/time relevance → verdict → policy → replay/watchtower. Verify names and actual flow against repository before presenting as exact; otherwise label architecture as simplified. Provide three or more curated synthetic cases with explicit timestamps and evidence snippets written for demo, one supporting, one contradicted and one stale/insufficient. Users select case, inspect evidence, adjust time window/policy, step through deterministic rules, and replay earlier checks. Show why classification changes, how timestamp checks differ from factual contradictions, and what happens if source confidence is insufficient. Never fabricate web sources or use sample claims about real people as facts; label synthetic. Do not require Tavily/Bifrost API keys; no automatic email, external retrieval or claims monitoring in v1. Optional authorized live connector can be separate owner-only extension with server secrets and consent, not needed for portfolio. Source tab highlights co-developed role, scheduled verification/reports, MongoDB-backed replay and policies. Acceptance: deterministic same input → same trace, stale evidence scenario, policy boundaries, source links correct, no external data submission for local demo.

### 7.4 FoG Lab: wearable research visualization (not a clinical tool)

Realistic schematic/3D exploded ESP32 + IMU + enclosure, or licensed verified geometry. Animate sample accelerometer traces, sliding windows, INT8 temporal CNN inference timeline, smoothing/hysteresis and haptic cue indicator. Use synthetic or explicitly licensed de-identified sample traces only; no personal health upload, no diagnosis or treatment recommendation. Label illustrative simulation if original model unavailable; use documented architecture and metrics as historical results, not real-time patient monitoring. Show limitations: ~70% event-level recall and fewer than 30 false alarms/hour on evaluation dataset as reported; context, patient-level split, model size and reported latency; no promise of safety, clinical effectiveness, zero errors or patient suitability. Real haptic motor is not controlled by the website; on-screen light/animation only, optional sound off by default. No request for sensors, Bluetooth, location or health information. Controls: play/pause trace, scrub timestamp, smoothing toggle on synthetic data, threshold slider with clearly explained effect, compare raw vs filtered alert segments. Acceptance: deterministic synthetic timeline, source/metric labels, no clinical claims, no unconsented data.

### 7.5 Local Version Control Lab: a working content-addressed toy repository

A virtual sandbox workspace unrelated to the user's real files. Edit sample documents, stage changes, commit with message, inspect hash-linked graph, compare diffs, checkout snapshot, undo/redo with two stacks. Deduplicate identical contents using actual hashes; label hash algorithm chosen by demo (FNV-1a for educational parity if verified; for content identity use collision checks or SHA-256, not claim FNV secure). Show blob store, commit parent link and stored file references. Keep one branch by default; optional branch/fork visualization explicitly marked extension, not claim original project has branch support. Checkout handles dirty changes with confirm, no deletion of arbitrary VFS. Pure reducer + typed serialization. Test same blob dedups, edits produce new snapshot, checkout restores exact content, undo/redo invalidates redo after new edit, hash collision does not overwrite content, import malformed rejected. “Reset demo” acts only on lab state. Repo link and implementation differences visible.

### 7.6 Raunak Lab: event website case study

Build a small visual “Design desk” for the festival website: project brief, role, verified live link, owner-provided/approved screenshots or a neutral wireframe clearly labeled as illustrative, responsive desktop/mobile frame toggles, UI architecture notes only if sourced. If site inaccessible, preserve link and report availability unknown; do not iframe by default or invent traffic/attendance. No photos of owner, peers or event attendees without appropriate permission. Use original geometric festival-inspired illustration as fallback. Show leadership context and actual design/deployment contribution. Acceptance: readable without visuals, link opens explicitly, no invented stats/stack.

### 7.7 Bonus Algorithm Workshop (signature polish)

Real algorithm visualization for bubble/insertion/merge/quick sort, binary search, BFS/DFS, Dijkstra with nonnegative edges, heap, stack/queue, linked list and AVL tree basics. Array generation seeded, custom bounded values, step/play/pause/reset, speed, complexity and actual comparison/swap counts; code pane with original snippets and line highlighting driven by events. Engine emits `compare`, `swap`, `visit`, `relax`, `rotate` etc.; step replay not separate algorithm. Dijkstra rejects negative weights; disconnected nodes show unreachable; BFS shortest paths only unweighted. Heap/AVL invariants tested. Allow open matching code template in CodeLab. Accessibility: textual step transcript, no color-only cues. This lab reinforces DSA skills; do not claim all algorithms part of original repos.

## 8. CodeLab — real browser IDE and isolated compilation

### UX and file integration

IDE window uses familiar editor/sidebar/output panels with retro styling. Open/create `.py`, `.cpp`, `.h`, `.txt`; tabs, unsaved indicator, autosave to explicit local project, manual save, import/export, sample templates (Hello World, arrays/sort, input sum, simple classes, NumPy optional if supported). Select language from file extension or toolbar; C++17/C++20 only if runner lists support. Show actual compiler/interpreter version from capability response. Input panel supplies stdin text; output panel shows stdout/stderr distinctly, exit code, compile time if reported, execution time if measured, status and diagnostics linked to line/column when parsable. Run/Stop buttons; Ctrl+Enter only in focused editor, not global. Resizable panels with keyboard alternatives. Run does not silently upload files; C++ shows explicit “Code and stdin are sent to configured runner; do not include private data” notice before first remote submission. Python executes locally when sandbox assets available. No account or telemetry by default. Support single-file v1 plus controlled project multi-file as optional with limits. Syntax highlighting is not compilation. No fake static output. Editor must remain useful even if runner unavailable; preserve source and export.

### Execution contract

```ts
type Language = 'python'|'cpp17'|'cpp20';
interface RunRequest {
  id: string; language: Language; source: string; stdin: string;
  files?: Array<{name:string; content:string}>; // only if explicitly enabled
}
interface RunResult {
  id:string; status:'queued'|'compiling'|'running'|'ok'|'compile_error'|
    'runtime_error'|'timeout'|'cancelled'|'output_limit'|'unavailable';
  stdout:string; stderr:string; exitCode:number|null;
  compileMs?:number; runMs?:number; truncated:boolean; runtimeVersion?:string;
}
```

Schema validation (e.g. Zod) at every boundary; client state machine idle → preparing → queued/compiling/running → terminal. Unique request ID, generation token, ignore late results after cancellation/re-run; cancellation reaches runner when possible, enforce deadline even if client disconnects. Logs strip dangerous terminal control sequences; output always text. Never interpret stdout as HTML, CSS, JS or shell commands. Limit source 32 KiB, stdin 8 KiB, output combined 64 KiB initially; return explicit truncation. Bound line count, file names and request body. No arbitrary compiler flags, package installation, custom paths or runtime versions supplied by client beyond allowlist.

### Python: genuine CPython via Pyodide

- Self-host a pinned Pyodide distribution and vetted optional packages. Lazy-load only upon Python run; show real download/init progress or indeterminate status. Verify assets are served with correct WASM MIME, integrity/provenance and compatible browser policies. No full runtime in desktop bundle. Python supports standard library within WASM limitations; optional NumPy if compatible, not all native extensions. `pystl-cpp` native wheel is not assumed compatible.
- Execute in a dedicated isolated-origin app/worker with no app session, cookies, credentials, shared VFS or secret storage. Consider opaque sandbox frame with `allow-scripts` only if runtime works; otherwise use distinct registrable sandbox origin with strict CSP, no privileged app APIs, no credentials, restrictive permissions and audited IPC. Worker alone does not protect same-origin data: Pyodide can expose JavaScript bridges. Restrict network to necessary runtime assets; block arbitrary network, worker creation and external imports as supported by chosen design. Validate source/origin (or unique MessageChannel capability for opaque origin) and schemas, never expose arbitrary methods. Do a threat review before public enabling; if secure setup can't be verified, use same hardened remote runner for Python too and label remote execution. No “safe” claim based only on Python import blacklists.
- Fresh globals and per-run temporary virtual FS, only selected source/stdin copied in, no app VFS mount. Prefer dedicated runtime worker lifecycle with hard termination on timeout/stop and dispose run state; warm runtime reuse only if reset/isolation verified. Use `runPythonAsync`, configure stdout/stderr and stdin correctly for pinned version. No real interactive stdin by default; predefined multiline input. EOF behavior documented. Worker streams bounded output; main validates; stop after 3s execution target (allow separately bounded runtime download), terminate worker if cooperative interrupt fails. SharedArrayBuffer interrupts optional if cross-origin isolation configured; terminate worker works without them. Browser memory limits are not hard quotas; use conservative workloads, limits and test runaway cases; disclose residual resource risks. No arbitrary user-controlled package downloads or `micropip` from arbitrary URLs; enforce network policy rather than assume Python restrictions are sufficient.
- Test `print`, arithmetic, input, multiline, Unicode, syntax error, exception, infinite loop cancellation, repeated runs no leaked variables, huge output cap, denied cross-origin data access. Test browser fallback to remote if chosen. Never hang desktop while executing.

### C++: real compiler via separate runner

Piston's public API is not assumed free or available; upstream docs report restricted public access since February 2026. Choose self-hosted vetted Judge0/Piston or authorized equivalent, on separate hardened execution infrastructure; a regular web function must never compile/run arbitrary binaries. Use a server-side broker that validates request, selects allowlisted language/version and limits, forwards to configured runner via server credentials, polls/streams results and maps statuses. No client-facing upstream URL/token. A self-hosted runner alone does not guarantee security; review isolation configuration and keep it patched. Development may use a local isolated runner, but production requires independent runner service. Provide reproducible setup instructions and opt-in deployment, not automatic expensive resources.

- Enforce per-job isolation for both compilation and execution; unprivileged disposable environments, no host mounts, no Docker socket, no secrets, no access to internal services or network egress, read-only base image, bounded temporary storage, process/file descriptor limits, CPU/memory/time limits, cleanup on success/error/timeout. Use maintained sandbox technology appropriate to untrusted multi-tenant workloads; independent security review, defense in depth; do not treat ordinary containers alone as sufficient. Never interpolate source or input into host shell; use structured API and arguments. Do not provide an arbitrary shell endpoint or remote filesystem. Keep broker and runner network segmented, upstream reachable only from broker. Restrict execution API to safe allowlist, no language packages/install endpoints exposed. No public enablement until isolation verified.
- Initial suggested constraints: compile wall <= 12s, run wall <= 3s, CPU/memory/disk limits chosen from runner support (e.g. 128–256 MiB run memory, compile memory independently bounded), process count limited, output 64 KiB, 1 active job/session and small global queue. Tune against real toolchain and verify limits; do not claim exact enforcement if runner can't enforce. Rate limit per session and coarse abuse controls, cap global spend, use anonymous short-lived session capability, strict CORS, origin validation, TLS, anti-CSRF where credentials used. Logs metadata only (status, elapsed, size), avoid source/stdin retention, no public submissions directory. Rate-limit errors clear, no account required for portfolio. Disable runner cleanly if misconfigured or budget exhausted; don't silently fall back to unsafe execution.
- Endpoint examples: `GET /api/capabilities` returns supported languages, runtime version, availability and limits; `POST /api/runs` accepts validated request, returns job ID or immediate result; `GET /api/runs/:id` authorized by same anonymous capability; `DELETE /api/runs/:id` cancellation. No cross-session job access. TTL for result storage (short, e.g. 5 min), hard expiration. Use exact configured runner API from official docs rather than guessed language IDs. Health checks do not leak private endpoints or secret names.
- Environment examples (names only): `RUNNER_BASE_URL`, `RUNNER_TOKEN`, `RUNNER_ENABLED`, `ALLOWED_WEB_ORIGIN`, `RUNNER_MAX_CONCURRENCY`; private server only. No client `VITE_` prefix for secrets. Document frontend deployment plus independent runner service. If deployment not authorized, provide local verified instructions and mark remote production runner pending. Do not call a mock compiler complete.

### End-to-end code tests

Compile/run C++ Hello World and `std::cin` sum; compile invalid syntax and map error; runtime nonzero exit; time-limit infinite loop using controlled fixture; huge output limited; cancel then rerun; validate unsupported language/oversize input; unauthorized job retrieval fails; no network/host/app file access from sandbox using safe QA fixtures and configuration review; worker termination releases resources. Verify actual compiler version/capabilities and test C++17/20 only if listed. Run two sessions concurrently and confirm isolation. Simulated runner permitted only in unit tests and explicitly labeled dev mode, never public release path. Offline Python status accurately reflects cached runtime availability, offline C++ disabled. Provide security checklist and privacy statement in UI.

---

## 9. Arcade — fourteen complete mini games

**All 14 are required.** They must be first-party working implementations, not launchers pointing to external games, static boards or clones of copyrighted visuals. Classic mechanics, original naming/art and attribution where required; check licenses/trademark for names and any libraries. No money, stakes, betting, paid randomness or external leaderboard. Use local personal records only. All games support start/restart, pause where applicable, instructions, mute, focus cleanup, save/resume for meaningful long sessions, keyboard or accessible buttons and touch. Local multiplayer/pass-and-play or simple bot, not online multiplayer. Each game window is resizable or responsive; fullscreen within OS optional. Game Hub shows cards with genre, local best, recent save and clear controls; search/filter, favorites optional. Record scores only from engine, not UI; no fake activity. Theme across games but distinctive art per game.

### Shared game architecture

```ts
interface GameEngine<S,A> {
  initial(seed:number, options:unknown):S;
  reduce(state:S, action:A):S;
  validate(state:unknown):state is S;
  status(state:S):'playing'|'won'|'lost'|'draw'|'complete';
}
interface SaveEnvelope<S> {gameId:string; schemaVersion:number; seed:number;
  updatedAt:number; state:S; bestScore?:number; options:unknown;}
```

Use deterministic seeded PRNG for shuffles, dice and spawns; store PRNG state or action sequence to reproduce. No biased shuffle; Fisher–Yates with unbiased integer mapping. Game engines pure, no direct DOM or storage; UI dispatches legal actions, invalid moves no mutation. Arcade motion via rAF fixed timestep (e.g. 60Hz sim, capped delta and substeps); pause on minimize/hidden/tab blur where relevant; board games pause clock, not turn state. Scope key events to focused game; avoid browser scroll only during active directional input. Save on meaningful state changes and close; debounced for frequent frames. Validate imported saves, version migrations and bounds. Dispose timers, listeners, audio on close. Optional replay deterministic with action log for turn-based games. Test each engine with rule-specific cases, not just screenshot.

### 9.1 Klondike Solitaire

Standard 52-card deck, seven tableau columns (1..7 cards, top face-up), stock/waste, four foundations. Default draw-one, optional draw-three. Alternate colors descending tableau; move ordered face-up runs, empty column only king, foundations same suit ascending Ace→King. Reveal top hidden after valid move, recycle waste to stock preserving order (unlimited in relaxed default). Drag/drop, click source then target alternative, double-click valid foundation move, undo with full reversible snapshot including stock/reveal state, optional conservative hint, restart same deal/new seed. Win all 52 cards foundations. No betting or monetary scoring. Original SVG card faces, no external assets. Test deck uniqueness, legal/illegal moves, draw order, foundation, undo, win and keyboard interaction.

### 9.2 2048-style number puzzle

4×4 grid, two initial tiles, arrows/swipe. Compress toward direction, merge equal adjacent once per move, compress again, add tile only on changed board (90% 2/10% 4 typical), score sum of created merged values. Win reaching 2048 with continue option; lose when full and no equal adjacent. `2,2,2,2 → 4,4,0,0` (not 8), `2,2,4,0 → 4,4,0,0`. Undo optional single move including RNG. Animated tile movement with stable IDs, no animation race. Test all directions, invalid move no spawn, score, loss/win, touch thresholds and focus.

### 9.3 Ludo

2–4 players local, bot optional for empty seats. Four tokens per player, board path of 52 shared track squares + color-specific home lane; model logical coordinates, not visual pixel movement. Choose documented ruleset explicitly: roll six to leave yard, six grants extra turn, exact roll to finish, capture enemy on non-safe shared square, safe squares marked, no stack/blockade rules in simple default (define occupancy: friendly tokens may share; enemy cannot be captured on safe cells; mixed colors allowed only safe squares). Decide whether capture gives bonus (default no), three consecutive sixes rule (default off or documented toggle). No hidden rule changes. Select only legal token, if none auto-advance after visible dice result. Win all four home. Seeded six-sided die and transparent roll history; bot chooses legal move via deterministic heuristic, no unfair rolls. 3D-styled tokens with CSS or optional low-cost mesh; board readable. Test path offsets for each color, start six, wrap into home, capture, safe cells, exact finish, pass, extra turn, win, save/restore mid-turn. Provide local pass-and-play privacy not necessary; current player obvious.

### 9.4 Snakes and Ladders

10×10 serpentine 1..100 board, 2–4 local players, optional simple bot. Fixed curated mapping of ladder bases→higher tops and snake heads→lower tails, no cyclic mapping; seeded rolls 1..6; exact 100 to finish (overshoot stays), one ladder/snake transition per landing; no extra roll default. Start off-board at 0; position labels correctly map rows; animate travel but engine result deterministic. Turn history and safe restart. Test serpentine coordinates, exact win, overshoot, mapping, player rotation, save. Original board art, snakes friendly stylized, no real dangerous activity.

### 9.5 Tic-Tac-Toe

3×3, local two players and AI (easy random legal, hard minimax). X first, detect eight lines, draw full board, no moves after terminal. Score series optional, alternate first player with clear setting. Keyboard arrow/grid or number keys, touch. Test all winning lines, draw, illegal moves, hard AI never loses from legal states (exhaustive), deterministic tie-breaking.

### 9.6 Connect Four

7 columns × 6 rows, gravity; alternating two colors, four in any horizontal/vertical/diagonal direction. Local two-player + optional AI (bounded minimax/heuristics in worker or depth/time budget). Illegal full column rejected. Highlight winning line, draw board full. Keyboard column arrows/Enter, touch drop. Test both diagonals, gravity, full columns, win before draw, legal AI moves.

### 9.7 Minesweeper

Original classic mine-clearing puzzle with beginner 9×9/10, intermediate 16×16/40, expert 30×16/99 if responsive. Generate mines after first reveal, safe first cell and optional neighbor protection if possible; record seed. Adjacent counts, zero flood fill iterative, flags toggle, chord on revealed number only if flag count matches (wrong flags can lose). Win reveal all non-mine cells, lose reveal mine. Timer active play only; no real explosive imagery, use abstract danger markers. Long-press/right click flag and explicit flag mode on mobile; keyboard grid and labels. Test first safe, unique mine count, edge counts, flood fill, flag/chord, win/loss, no timer before first move.

### 9.8 Snake

Grid-based, fixed movement tick, direction queue with reversal rejection, food spawns on empty cells, grow on eat, wall/self collision lose (classic default, optional wrap mode labeled), full board win. Speed ramps bounded; pause when unfocused; swipe and buttons, keyboard. Tail cell legal if it vacates on non-growth tick. Test collision, food not on snake, growth, opposite inputs, no duplicate timers, full board. Original pixel art.

### 9.9 Falling Blocks

Original block-stacking game inspired by classic tetromino mechanics, avoid copying proprietary trade dress/names/assets. 10×20 visible board plus spawn buffer; seven tetromino shapes, seeded 7-bag, rotations with documented kick table, soft/hard drop, ghost, hold once per piece, next queue, gravity levels, lock delay with reset cap, clear complete rows, game over on blocked spawn. Define score table e.g. 100/300/500/800 × level for 1–4 lines, soft/hard drop points optional, document. Controls configurable; touch buttons. Test rotation near walls, hold, row clears, gravity, lock, bag contains each piece, game over, pause. Use own palette/art.

### 9.10 Sudoku

9×9, row/column/3×3 constraints, given cells locked. Bundle validated unique-solution puzzles with difficulty tags from solver or generated in worker with uniqueness count capped at 2. Numbers and pencil marks, erase, undo, optional check/hint with explicit user action, completion when full valid (match unique solution). Save current cells and notes, timer optional. Keyboard navigation and number input, accessible cell coordinates. Test puzzle validity/uniqueness, given lock, notes, conflicts, completion, import rejection. No fabricated difficulty claims; define difficulty heuristics.

### 9.11 Pong

Local two-player or AI paddle, fixed-step physics, ball bounce against walls/paddles, angle based on impact offset, bounded speed, first to 7 default. Reset serve after goal, deterministic starting direction, pause. Mouse/touch paddle and keyboard W/S/up/down scoped; no unfair AI teleport (bounded velocity). Swept collision or substeps to prevent tunneling. Test wall bounce, paddle hit/miss, scoring, serve, frame-rate independence, AI bounds.

### 9.12 Breakout

Paddle, ball, brick grid with simple hit counts, 3 lives, clear all bricks win, lose all lives. Serve attached to paddle until action, collision resolution prevents repeated brick hit in same step; bounded velocity and substeps. Score from bricks, optional levels curated. Touch/keyboard, pause. Test corner collision, brick removal, life count, clear, game over, no clipping on resize.

### 9.13 Memory Match

4×4 default pairs of original icon symbols, seeded shuffle, reveal two, if match retain else flip after bounded delay, block third click during resolution, moves and elapsed active time. Difficulty 4×4/4×5/6×6 with even pairs; local solo or cooperative. Use actual symbols/labels not color alone. Save matched set and stable state; timer cleanup. Test exact pair count, same card cannot match itself, delay cancellation/reset, all matched win, accessible labels don't reveal hidden card values prematurely.

### 9.14 Checkers

8×8 English draughts rules: dark squares, 12 pieces per player, regular pieces move diagonally forward, mandatory captures (forward for men under chosen English rules), kings move/capture one diagonal step both ways; multi-jump continuation, promote on reaching far row (end turn on promotion in chosen variant), no move/no pieces loss; define draw by agreed draw or repeated position/move limit as documented. Local two-player, optional bot legal-move selection with bounded search. Click/select and keyboard navigation, highlight required capture, accessible legal move list. Test mandatory capture, chain, promotion ends turn, king backward, no moves loss, draw rule, save mid-chain. No external multiplayer or wagering.

### Additional games after release gates

Chess using tested rules library, non-monetized word puzzle with licensed local dictionary, sliding puzzle, maze generator with solver, non-racing abstract space arcade, reaction-time toy without score pressure, Conway's Game of Life (sandbox), Rubik-like cube with actual permutations (original presentation), rhythm pad using original user-created note patterns only. Optional; never delay required 14 for decorative extras. No unsafe/age-restricted content. Do not add actual gambling games or monetize games with chance-based purchases.

---
## 10. Studio — five fully playable 3D instruments

Studio is a windowed app, not a scrolling page. Its default layout is a slim toolbar (instrument tabs, camera, play mode, volume, help), a large real 3D viewport and optional compact note/recording panel. The playable object is the primary UI. **Never use a dropdown to select individual notes, keys, strings or frets.** Choosing the instrument through tabs is fine. A visitor should immediately be able to click and drag across the instrument as if running their fingers over it. No forced audio; clicking “Enable sound” or first play gesture unlocks the shared Web Audio context. There is no background track, licensed song, autoplay playlist, radio, streaming integration, or commercial melody preset. User-created notes only. Studio remains useful while muted via animation/labels.

### 10.1 Shared 3D implementation and asset pipeline

Use R3F/Three.js real perspective or orthographic camera depending on instrument. Model in Blender or generate actual parametric geometry in TypeScript for first functional slice. Export GLB with meters-based dimensions, consistent origin and transforms. Use an independent logical hit geometry layer with stable IDs; decorative mesh never determines pitch. Build all five procedural models as functional fallback and upgrade appearances with original or licensed GLBs only when mappings validated. No image plane pretending to be a 3D instrument. Original textures (wood grain procedural or approved CC0), physically based lacquer, rough metal, polished silver, keys with separate pivots, drum heads and cymbals. Directional key light, fill and environment from locally licensed HDRI or procedural lighting. Avoid expensive full-scene real-time shadows on low-end; bake ambient occlusion where appropriate. Model should remain recognizable under low quality.

| Instrument | Required independent playable geometry | Camera / interactions |
|---|---|---|
| Guitar | 6 strings × 23 positions including open, frets, nut, bridge, body, tuners | Fretboard close view, full guitar, zoom/pan/orbit mode |
| Piano | 88 separate key hit IDs and animated pivots, sustain pedal | angled full keyboard, focused octave zoom, horizontal pan |
| Drums | kick, snare, toms, hi-hat, crash, ride with articulation zones | seated top/front angle, orbit on explicit mode |
| Flute | logical pitch strips/pads aligned to keywork, movable key meshes, holes | full flute and close-up keywork |
| Harmonica | 10 holes with two direct blow/draw hit regions per hole | angled close-up mouthpiece, front playable view |

Each scene has `modelVersion`, source/license, triangle/texture budget, logical mesh naming manifest and tuning/pitch map. Example mesh names `gtr-s0-f0` (low E open), `piano-midi-60`, `drum-snare-head`, `flute-finger-L1`, `harp-h04-draw`. Validate manifest counts, unique IDs, valid coordinates and actual hit tests. Use GLB compression after verifying hit proxies preserved. Asset goals per instrument 0.5–2 MB compressed model, <=100k visible triangles initial, texture 1k/2k selectively, lazy load one instrument at a time. Total asset downloads incremental. Fallback geometry must be visually designed, not placeholder boxes; no dependency on paid 3D marketplaces. License every sound/model/font and credit in app. Use local files for reliability. No personal photo included in model textures or environment.

### 10.2 Pointer, touch and keyboard design — essential interaction algorithm

Pointer events attach to play surface, not page body. On pointerdown within valid hit, capture pointer, create `{pointerId, hitId, voiceId, lastEventTime, mode}`. Convert client coordinates using current canvas bounding rect to normalized device coordinates, raycast into hit proxy meshes only; nearest legal hit with correct priority (black piano keys above whites; actual string/fret region). Canvas inside transformed/resized window must still resolve hit correctly; account for DPR only in renderer, not twice in client coordinate conversion. `pointermove` for captured pointer: process coalesced events where supported and interpolate long screen-space segments at reasonable spacing, raycast crossed hit regions in order, deduplicate repeated same cell, trigger/release note only on meaningful transition. Cap interpolation work and event rate, prioritize input latency; don't drop intentional fast sweeps. Use stable hysteresis near boundaries to prevent jitter retrigger. For percussion, strike on entry only while pressed or explicit hover-play mode off by default; velocity from pointer movement/pressure if reliable, otherwise fixed normalized default. For string/piano sweep, note-on for new hit and note-off/release previous according to instrument semantics; other active pointers remain independent.

```ts
interface HitTarget { id:string; instrument:InstrumentId; midi?:number;
  articulation?:string; string?:number; fret?:number; hole?:number;
  breath?:'blow'|'draw'; }
interface ActivePointer { id:number; currentHit:string|null; voiceIds:string[];
  lastX:number; lastY:number; lastTime:number; }
```

Use Map keyed by pointerId; multi-touch chords, independent release. `pointerup`, `pointercancel`, `lostpointercapture`, window blur, tab hidden, window minimize, instrument switch, component unmount, Escape/panic all release active voices and pressed geometry. Don't use mousemove + click only. On crossing outside viewport release or damp according to mode, resume only on re-entry while captured. Use `touch-action:none` only on actual instrument play area, keep page/window normal scroll elsewhere. Orbit/zoom/pan via explicit camera mode, two-finger gesture only if not currently playing; don't steal two-finger chords. Provide Reset view and camera preset buttons, no tiny hidden interaction. Wheel zoom only when focused and intentional; use +/- buttons. Dragging window title bar never plays notes. Pointer capture retargeting requires coordinates from events, not event target alone. Test high-DPR, browser zoom, resize, overlapping windows, pointercancel, multiple simultaneous touch pointers and sweep across cells.

Keyboard mode: focusable surface plus explicit labeled controls; map QWERTY to instrument notes or pads, show legend, octave/range controls where needed. Don't globally capture keys or fire when typing terminal/code. Ignore auto-repeat for note-on except explicit repeating mode. Keydown/keyup track physical code and active voice; release on focus loss. Screen-reader alternative is accessible HTML note grid/pads for every playable pitch, synchronized audio and labels, not a dropdown. For guitar, rows = strings and columns = frets, arrow navigation and Enter/Space to pluck; for harmonica holes each has blow/draw buttons. Flute finger combos accessible toggles. Provide plain textual tuning, sound state and active notes; avoid announcing every rapid note via live region. Reduced-motion limits camera/animations without disabling play.

### 10.3 Audio engine

One lazily initialized AudioContext shared by app, with separate instrument gain buses, optional gentle EQ/reverb, master gain, limiter/compressor to prevent clipping and mute. Never create one context per instrument or note. Unlock via explicit user interaction, handle suspended/interrupted state and resume only on gesture. Respect mute before starting voices. Audio sample playback preferred: original recorded notes or compatible licensed multi-sample library, round robin/velocity layers where available, trim leading silence, normalize with headroom, verify pitch/tuning; use synthesized fallback with correct fundamental and plausible envelopes when assets absent. Sample caches use decoded AudioBuffers, LRU budget (e.g. 64 MB), lazy instrument decode, release unused buffers when possible. Don't claim samples are realistic recordings if generated. Original samples must not contain copyrighted songs. Use manifest `sampleId, instrument, rootMidi, articulation, velocityRange, loopStart, loopEnd, license, sha256, path`. Pitch-shift nearest root note using `playbackRate = 2^((midi-rootMidi)/12)`; sample every few semitones for natural timbre. For sustaining samples, validate loop points/crossfade and pitch. Use source nodes per voice, shared effects bus, gain envelope with small attack/release ramp to avoid clicks. Drum one-shots, piano/guitar decaying, flute/harmonica sustained until release. No samples secretly fetched from unlicensed external sources.

Pitch standard A4=440 Hz, 12-tone equal temperament: MIDI C4=60, A4=69, frequency `440 * 2 ** ((midi - 69) / 12)`. Use canonical pitch naming including octave (`midi=12*(octave+1)+semitoneIndex`). Provide optional tuning reference only if all instrument mappings update coherently; default fixed. Use unit tests for A4 440, C4 261.6256, E2 82.4069, E4 329.6276, C8 4186.009, and all note tables. For synthesized fallback use band-limited oscillators or filtered noise as appropriate; guitar Karplus–Strong/short pluck envelope, piano additive partials/decay, flute sine plus quiet breath noise, harmonica reed-like harmonic envelope, drums separate noise/tonal envelopes. Avoid falsely implying sampled realism; prioritize accurate note and responsive attack.

```ts
interface AudioEngine {
  unlock():Promise<void>;
  noteOn(event:{instrument:InstrumentId; midi?:number; articulation?:string;
    velocity:number; at?:number; owner:string}):string;
  noteOff(voiceId:string, at?:number):void;
  setInstrumentGain(id:InstrumentId,value:number):void;
  setMasterGain(value:number):void;
  stopOwner(owner:string):void;
  panic():void;
}
```

Voice pool cap initial 32–48 active voices, piano sustain can use bounded 64 if measured; steal oldest quiet/released voice first, short ramp. Track by voice ID not note number (same pitch on multiple strings or fingers possible). Drum choke group for open/closed hi-hat. AudioContext clock for scheduling, use lookahead for recording playback, `performance.now` only for UI measurement. Provide velocity normalized 0..1, master default conservative ~25–35% and mute. No forced audio on boot. Measure note-on callback to scheduled source and actual onset in supported test environment; don't claim <10 ms physical latency without loopback. Target responsive <50ms typical event-to-audio start on tested device after assets ready, disclose browser/device limits. No microphone required, no recording of visitor speech. Browser audio permissions and offline state clearly shown.

### 10.4 Guitar — fretboard you can run your fingers across

Model a six-string electric guitar, standard tuning low to high **E2 A2 D3 G3 B3 E4**, 22 frets + open = 138 positions. Guitar full view with realistic body, bridge, pickups, neck, headstock, strings of descending thickness, fret markers at 3/5/7/9/12/15/17/19/21, double at 12. 25.5-inch scale example (`L=0.6477 m`); string spacing interpolates nut-to-bridge; equal-tempered fret distance from nut `d(n)=L*(1-2^(-n/12))`; fret 12 at L/2. Align logical hit strips between fret wires to actual scale. Open-string target at nut/bridge-pluck zone clearly marked; fret n region is between fret n-1 and n (press behind nth fret). Each string/fret cell hit proxy must be forgiving without overlapping neighbors incorrectly. Visual string line extremely thin but hit region broad enough; use near-string lane selection by local coordinate nearest string, then fret region via distance. Open notes accessible via labeled six open zones, not menu. Test 22nd fret and both outer strings. Add fretboard camera with neck expanded horizontally so 138 positions usable even on touch; pan/zoom by explicit controls. Full view can switch to detail by click on neck.

```ts
const OPEN_MIDI = [40,45,50,55,59,64] as const; // low E to high E
function guitarMidi(stringIndex:number, fret:number):number {
  if (!Number.isInteger(stringIndex)||stringIndex<0||stringIndex>5||
      !Number.isInteger(fret)||fret<0||fret>22) throw new RangeError('invalid guitar cell');
  return OPEN_MIDI[stringIndex]+fret;
}
```

Examples: low E open E2 (40); low E fret 5 A2 (45); A fret 3 C3 (48); D fret 2 E3 (52); G fret 0 G3 (55); B fret 1 C4 (60); high E fret 12 E5 (76); high E fret 22 D6 (86). Open/fret maps must be tested exhaustively. Default **Touch-to-play** mode: clicking any fret/string intersection immediately plucks that pitch (do not force physical two-hand technique). Dragging lengthwise produces sequential fretted notes and crosswise sweeps strings. Visually depressed string/key and subtle vibration with physically plausible decay; no geometry update that changes hit map mid-gesture. Same-string glide optionally damp/retrigger or sample legato mode; default re-pluck each crossed fret. Multi-touch frets on independent strings can form chords; same string multiple frets: prioritize highest held fret in realistic mode, in touch-play one voice per string to avoid impossible chord; define consistent arbitration. Second **Fret & strum** mode: click/hold/toggle frets to set fingering, click/drag across bridge strings to pluck each held fret/open; muted string toggle, simple chord diagrams optional, strum down/up based on pointer travel. Support mouse latch for one-pointer chords and touch multiple fingers. No note-selection dropdown. Optional bend/vibrato after core, pitch bend bounded/visibly indicated, don't interfere with glissando. Left-handed camera/orientation optional with same tuning IDs. Keyboard grid and chord mode accessible. Acceptance: every MIDI position verified, note sweep crosses correct cells, same string arbitration, open strings, strum order, no stuck notes on close/blur, camera mode never sounds accidental notes.

### 10.5 Piano — real 88 keys, glissando and chords

Model full 88-key piano keyboard **A0 (21) through C8 (108)**, 52 white/36 black keys. Derive pitch order from MIDI classes, not hardcoded visual assumptions. White pitch classes `{0,2,4,5,7,9,11}`, black `{1,3,6,8,10}`. Place black keys between appropriate white neighbors, correct pattern of groups 2 and 3, short/narrow raised geometry, black hit priority where overlap. White key has playable exposed front and back where not blocked. Separate pivot per key, 2–5 mm visual travel scaled appropriately; highlight pressed key and show note label. Full keyboard view + 2–3 octave focus view with actual scrolling/panning camera (not note dropdown), octave jump buttons; default C4 region playable. Mouse click/drag across white and black keys triggers correct sequence, release previous as new keys crossed unless sustain. Multiple pointers/key presses allow chords. Keyboard QWERTY mapping for chromatic octave with white/black row pattern, octave up/down, press/release tracking. Sustain pedal actual toggle/hold or clickable 3D pedal; Space only when instrument focused and no conflicting controls. Note-off while sustain pressed queues release, pedal up releases only notes no longer held. Repeated same pitch can have overlapping voices capped. Optional velocity from pointer pressure/speed not mandatory. Audio piano samples with velocity layers where available, otherwise labeled synthesized; no forced song demos. Acceptance: 88 unique pitches/keys, endpoints, black precedence, keyboard chord, glissando, sustain behavior, focus loss all notes released, touch pan distinct from play.

### 10.6 Drum kit — real kit, distinct articulations

Model kick with pedal/beater, snare, high/mid/floor toms, hi-hat pair, crash cymbal, ride cymbal, stands and stool. Use separate hit zones for **at least 12 sounds**: kick, snare center, snare rim, high tom, mid tom, floor tom, closed hi-hat, open hi-hat, pedal hi-hat, crash, ride bow, ride bell (optional splash). Raycast proxy discs/cylinders with zone priority (ride bell above bow; rim ring separate from center). Click/tap actual drum head/cymbal, click pedal for kick/hat. Pointer drag across kit strikes each newly entered zone, not continuous machine-gun trigger; repeated strikes require release/leave or deliberate keyboard retrigger. Velocity from pressure/motion where supported, optional accent shift key when focused. Animate drumhead displacement, cymbal wobble using damped oscillation, hi-hat opening/closing, kick beater; audio timing independent from animation. Hi-hat open/closed toggle via clickable pedal, keyboard modifier; closed/pedal hit chokes active open voice with quick release. Distinct samples/timbres, not same audio pitch-shifted for all drums. Example GM percussion identifiers for interoperability: kick 36, snare 38, side stick 37 (rim approximation), low floor tom 41, low-mid 47, high tom 50, closed hat 42, pedal 44, open 46, crash 49, ride 51, bell 53. Audio engine articulation IDs primary, don't treat drum pitches as melodic MIDI. Keyboard legend e.g. Space kick, S snare, A rim, D/F/G toms, H closed hat, J open, K pedal, C crash, R ride, E bell; avoid global shortcuts. Use real spatial positions, optional stereo pan subtle, user can turn off. Acceptance: all 12 distinct, correct choke, repeated hit handling, touch taps, no accidental triggers while orbiting, pause releases pending voices.

### 10.7 Concert flute in C — direct-note mode plus accurate fingering mode

Choose transverse concert flute, not recorder; silver headjoint with embouchure hole, body keywork, footjoint, realistic posts/rods/pads. Default C-foot instrument with chromatic target C4–C7 (37 notes inclusive; upper range is advanced and real flute behavior differs; this is a virtual instrument). Physical flute is not a piano: multiple finger combinations plus register/air control determine pitches. Do not claim that every single mechanical key equals one pitch.

**Direct-note mode (default):** visually aligned interactive pitch rail or transparent note pads on/just above flute keywork, with 12-note chromatic positions plus octave/range buttons or a scrollable rail embedded beside flute; label these as virtual direct-note controls, not literal flute fingering. For complete 37-note access, choose rail with clearly labeled C4–C7 positions or three registers with pitch pads. Click/drag across the pads over the actual 3D body and hear sustained accurate flute notes. A new pad changes note with short crossfade; release stops. Monophonic by default (one flute), last-note priority for multiple pointers; keyboard equivalent. Provide camera close-up and large targets on touch; no note dropdown. Show relevant key animation for verified fingering when available, otherwise generic movement without claiming accuracy.

**Fingering mode:** actual clickable/touch key meshes toggling held states, left-hand thumb/index/middle/ring and right index/middle/ring, pinky/footjoint/trill keys as appropriate. A dedicated virtual breath control (hold button, Space or touch pad; no microphone, no requirement to physically blow), register selection for octave/air, note resolver uses data-driven fingering table derived from a reputable flute fingering chart, verify every mapping and alternate fingering with source. Don't invent combinations. Show valid note, unknown/unsupported combination clearly (silence), highlight closed keys; mouse latch allows combination selection, multitouch press mode optional. Model linkage logic where practical (one finger may close multiple pads); distinguish finger controls from resulting closed holes. For v1 accurate standard fingerings for at least C4–C6 chromatic, extend to C7 where verified, direct-note mode still covers full range. If reliable fingering source not available, explicitly disable unverified combinations; full accurate chart is a release enhancement, never fake “correct” fingering. Sustain breath until release; changing fingering updates pitch cleanly. No physical breathing exercise or microphone access. Acceptance: chromatic MIDI 60–96 direct mode, monophony/release, correct verified sample fingering fixtures (including octave distinction, low C and C# foot keys), inaccessible combos silent, camera movement independent from note selection.

### 10.8 Harmonica — 10-hole C Richter diatonic

Default is **10-hole C diatonic Richter harmonica**, not chromatic or tremolo. User did not specify type, so choose common portable standard and state it in UI. Render real 3D mouthpiece, metal cover plates, comb and ten numbered holes. Each hole has two directly playable hit regions, upper/lower (or front visible split with color + arrows): **blow** and **draw**. Default pointer down on upper half blows, lower half draws; alternatively a global hold/keyboard modifier can choose breath direction while click-dragging across the actual holes. Both regions always accessible on touch and labelled; do not use note dropdown. Visual arrow for airflow and subtle reed highlight. Drag across holes in same breath direction plays pitches in order, cross between upper/lower changes breath; sustain until pointer release, monophonic single-hole mode default, optional adjacent-hole chord mode when multiple adjacent holes held with same breath direction (no physically impossible simultaneous blow/draw; deterministic policy and label). No microphone or physical breath sensing. Optional harmonica bends after core only with verified hole-specific pitch ranges; never mislabel a fully chromatic instrument. Native unbent notes include duplicates; some scale notes unavailable without bends.

| Hole | Blow | Blow MIDI | Draw | Draw MIDI |
|---:|---|---:|---|---:|
| 1 | C4 | 60 | D4 | 62 |
| 2 | E4 | 64 | G4 | 67 |
| 3 | G4 | 67 | B4 | 71 |
| 4 | C5 | 72 | D5 | 74 |
| 5 | E5 | 76 | F5 | 77 |
| 6 | G5 | 79 | A5 | 81 |
| 7 | C6 | 84 | B5 | 83 |
| 8 | E6 | 88 | D6 | 86 |
| 9 | G6 | 91 | F6 | 89 |
| 10 | C7 | 96 | A6 | 93 |

Note octave conventions: scientific pitch notation A4=440; hole 7 reverses ordering (draw lower than blow), do not generate as uniform intervals. Use pure mapping arrays, test all 20 actions. Keyboard keys `1..0` map holes 1..10, default blow, Shift or explicit breath toggle draw; track breath at note-on and update/release correctly when modifier changes. Mouse/touch hit targets on 3D mouthpiece broad, full row fits screen with close-up. Harmonica timbre reedy/brassy with slight natural attack and sustained envelope; if sampled use compatible licensed harmonica notes, otherwise clearly labeled synthesis. Harmonica accessible note grid with explicit hole and breath labels. Acceptance: all notes correct, draw 2 equals blow 3 pitch but independent voices, hole 7 ordering, drag across holes, breath changes, no stuck notes. Optional alternate C tremolo or chromatic model only after core, with separate verified tuning; don't confuse maps.

### 10.9 Instrument switching and Studio polish

Tabs Guitar / Keys / Drums / Flute / Harmonica. Switch releases previous active notes and loads next model with actual progress; use short crossfade or real 3D assembly transition if performance allows, no scroll morph requirement. First-party model gallery with “Inspect” mode: orbit, pan, zoom, show part labels and materials, then “Play” returns preset. Maintain each instrument camera/range/volume settings locally. Stage background neutral graphite or recording desk, no portrait. Use a compact waveform/spectrum analyzer from real audio signal, note name + octave and frequency readout, no fake animation when silent. Add optional metronome (explicit start, tempo 40–240, stop button, no soundtrack), chromatic tuner readout of played note (not mic), velocity controls. All effects individually disableable. Don't add copyrighted preset tracks; original empty workspace and simple isolated pitch demonstrations only.

### 10.10 Studio recording, sequencer and export (signature polish)

Record own note events, not external songs. User explicitly starts/stops; record relative AudioContext time, instrument, MIDI/articulation, velocity, note-off, sustain and tempo; don't record microphone. Multi-track overdub optional after basic takes; transport play/pause/stop, seek, loop region, quantize toggle (non-destructive), mute/solo per instrument, volume. Store editable event list and metadata in `/home/guest/Music` as versioned `.arysong.json`, validate durations (e.g. 5 min max take), event counts and ranges. Export JSON, Standard MIDI file if implemented with correct note/channel/percussion mapping, and WAV via OfflineAudioContext from same sample/synth engine (document size/time limits). No fake MP3 export, no copyrighted demo clips. Playback schedules actual event timings with bounded lookahead, cancel pending nodes on stop, release on close unless user explicitly enables background playback with tray controls. Show original vs quantized timing. Minimal piano roll for melodic tracks, step grid for drums; clickable/drag editing, snap grid, undo/redo. Basic multitrack timeline must work before adding effects. Test record note-on/off pairs, tempo conversion, loop boundary no stuck voices, WAV header/duration/peak valid, import/export roundtrip, MIDI note data if offered. User can delete takes from VFS; no upload by default.

## 11. System-wide 3D, animation and performance strategy

Core shell DOM-based, not a giant WebGL canvas with inaccessible UI. Use actual 3D selectively: boot terminal, optional wallpaper, five playable models, neural network scene, wearable model, version control graph optional. 2D boards are preferred for game correctness and readability; selective 3D tokens/dice (visual only) and physically styled buttons add depth without making every app GPU-bound. Dice result from seeded engine before animation; no physics-derived fairness claims. Keep a renderer manager: active Studio or lab gets full framerate, static preview renders on demand, hidden apps stop; at most one primary interactive canvas plus one low-rate decorative canvas. Disable wallpaper while heavy 3D app visible or low-quality mode. Dispose geometries/materials/textures carefully with shared reference counts; no disposing active cached resource used elsewhere. `webglcontextlost` handler pauses, shows recovery/fallback, rebuilds from state on restore; don't crash desktop. Use lazy imports, progressive asset loads, cancel stale requests, cache only licensed same-origin assets. Avoid unbounded particles or postprocessing. Adaptive DPR e.g. min(devicePixelRatio,1.5) high and 1 low, measure; cap shadows, texture memory, draw calls. Use instancing for repeated geometry, compressed assets where supported, render on demand when scene idle. Window drag doesn't rerender whole desktop store each pixel; selective subscription, local transform, commit on end. Avoid huge blur over canvases. Main thread work >50ms investigate; worker for heavy math. App shell loads without 3D first.

### Performance targets (targets, not claims)

- Initial compressed JS/CSS budget ~250–350 KiB excluding deferred apps, fonts ~100 KiB, no Pyodide/Monaco/GLB on initial desktop. Static portfolio much lighter. Record actual bundle reports and adjust if justified.
- LCP <=2.5 s on representative mobile throttling for static portfolio; desktop interactive <=3 s typical cached assets, measure cold separately. No forced long boot. CLS <=0.1, INP target <=200ms on representative browser; report lab vs field distinction.
- Desktop interactions near 60fps on tested mid-range laptop; 3D >=30fps on tested modest device after adaptation. Measure frame-time distribution and dropped frames; no guarantee on all hardware. Test at 1366×768, 1920×1080, 390×844 and tablet, DPR1/2; CPU throttling + WebGL disabled.
- Long session: open/close Studio 10 times, play games for 15 minutes, switch workspaces, compile/cancel repeatedly, watch memory and listener counts. No runaway loops, audio or worker after app close. Report actual data and environment.

## 12. Accessibility, responsive design and recruiter path

Aim WCAG 2.2 AA for core UI, not a claim until audited. Semantic buttons/links, real labels and focus indicators, keyboard access to all shell actions, focus restoration and trapped modal only where needed. Screen reader can navigate standard portfolio and app list without 3D. All meaningful visuals have text/HTML equivalent. Games board semantics and textual state/controls (e.g. row/col, current turn, legal moves); avoid color-only identification and inaccessible canvas-only score. Use roving tab index for dense grids rather than 138/88 tabs; accessible note grid still offers all pitches. Key remapping/alternative buttons for action games; disclose limitations of real-time play and provide adjustable speed where feasible. Avoid flashing CRT, strobe effects and forced motion; respect `prefers-reduced-motion`, disable boot camera transition, window animations, animated wallpaper, particle effects, but never remove functionality. Sound independent from visual feedback; captions/status for events. Volume control accessible; mute persists.

Mobile desktop is OS-inspired home screen with bottom dock, app drawer and full-screen app sheets, not scaled desktop. Responsive resizable panels become tabs; safe-area insets, dynamic viewport, touch gestures don't conflict with browser navigation; no hover-only controls. Studio instruments close-up with explicit range pan, piano key width adequate, flute/harp pads large; fallback 2D grid if too small. Games board scales and scrolls only as needed, controls reachable. Code editor uses textarea fallback if Monaco mobile behavior inadequate, preserve run/save/stdin. Orientation changes preserve app state. On tablets allow windows where comfortable. Direct HTML portfolio works without JS or with slow connection; contact and resume never gated behind shell. No forced tutorial. Provide “Exit desktop / View portfolio” always visible. Test 200% zoom, keyboard only, screen reader smoke test and reduced motion/no audio/no WebGL.

## 13. Security, privacy and reliability checklist

- Local-first, no third-party analytics, advertising, trackers or account by default. No microphone/camera/geolocation/notification permission requests for required features. External links explicit, `noopener noreferrer`, URL allowlist for portfolio links. No third-party iframes for profile/repo content. Contact via approved mailto/copy, no unneeded backend.
- Treat imported files, URLs, code output, Markdown, project content and save JSON as untrusted. Validate schemas, size limits, filenames, numeric ranges, versions. Render text as text, sanitize Markdown with allowlist, block raw HTML/JS, unsafe URL schemes and SVG scripting. No `dangerouslySetInnerHTML` except audited sanitized pipeline. VFS capability checks independent of UI. No code or plugin installation in app origin. Never grant Python runtime access to browser profile data or app secrets. C++ broker isolation and tests per §8. No untrusted code on main app host. Use CSP with restrictive default-src, script-src, connect-src, frame-src, worker-src appropriate per origin; avoid `unsafe-eval` for shell. WASM needs appropriate policy on sandbox origin only, test. Set referrer policy, permissions policy, HSTS in production, X-Content-Type-Options and frame-ancestors appropriate; separate sandbox framing policy intentional. Don't weaken all origins to solve WASM issues.
- No secrets committed or exposed in Vite bundle, source maps or console. `.env.example` names only; secret scanner, dependency audit and licenses. Broker allowlist, rate limit, resource caps, no source retention by default, no internal network egress. Never publish runner before security tests. Document threat model, residual risks and incident disable switch. No misleading “secure OS” claims.
- Data resilience: catch IndexedDB failure, quota, corrupt save, malformed URL, missing asset, worker crash, runner 429/503, offline, context loss. Keep app shell operational, show clear recovery, retry only idempotent calls with bounded backoff; do not resubmit code silently. Export before reset, never silently erase user state. Error boundaries per app plus shell recovery safe mode (`?safe=1`) disabling heavy assets/restore; preserve storage. Unhandled rejection logging local bounded diagnostic with copy button, never automatic upload.
- Do not publish raw supplied résumé, phone number or personal photograph. Approved public fields only; keep private originals outside public directory and Git. Review school/college details, email and optional public résumé with owner before release. No collection of visitors' personal details. Privacy page describes local storage, optional runner code transmission, export/delete and external links.

## 14. PWA, offline and installation feel

After core stable, add manifest with original icon (stylized `A>` glyph or terminal silhouette), name AryanOS, theme colors, standalone display if supported, install action only when browser supports it. App is still a website, not native OS; no misleading permissions. Service worker precaches shell/static portfolio/essential icons, on-demand versioned caching for games and approved local assets; large runtime/samples opt-in cache with size estimate and clear cached data action. Never cache code submissions, secrets or arbitrary network responses. Offline banner: portfolio, cached local games, VFS and Studio work if assets cached; Python only if runtime cached and sandbox support verified; C++ unavailable offline. Don't claim everything available on first offline visit. Update prompt after no dirty jobs or explicit restart, don't forcibly refresh mid-game or code edit. Preserve schema compatibility; previous asset versions clean after safe activation. Test first online load → offline → launch cached game, reopen saved note, offline uncached app helpful status, online recovery, update retains local files. Cache storage separate from user data; clear cache doesn't erase documents.

## 15. Cross-app features that make it feel like an actual desktop

These are integration polish, not independent empty apps. Implement after the owning apps work.

- **File open associations:** save Python source in CodeLab → Home shows file → double-click opens editor → Console `python` submits same contents. Project Lab exports a small illustrative JSON trace → Notes can inspect text. Studio saves take → Home opens Studio with validated take. No arbitrary execution on file open.
- **Workspace presets:** Work opens Projects and CodeLab; Play opens Arcade; Studio opens Studio; Lab opens Project Lab. Buttons launch existing instances, never wipe current workspace. Restore layouts locally.
- **Desktop command palette:** one search index for portfolio projects, games, instrument tabs, commands, files and settings. Search “pystl” opens case study, “guitar” opens Studio fretboard, “python” opens CodeLab. No private data leaves browser.
- **Notifications:** code run finished, export complete, file save, optional game completion; actual results only; notification action focuses correct window. DND and volume independent. No gamified retention or daily streaks.
- **Window sharing/deep links:** allowlisted app/project/game IDs only; do not encode private files/code/takes in URLs. Copy share link for project or game launcher; recipient sees fresh state. No remote collaborative state by default.
- **System info / About AryanOS:** build/version from CI, actual supported features, dependency credits, architecture diagram, local uptime, link to source repository once available (do not invent URL), change log and privacy. Distinguish AryanOS project from original portfolio claims; after real release, owner may add it to résumé.
- **Optional interactive terminal wallpaper:** 3D computer with clickable power switch or key opens Console, tiny animated code on screen from original harmless commands; low-cost and off by default on mobile. No input stolen by wallpaper.
- **Optional desktop themes:** Phosphor default, Amber CRT, Paper Terminal; tokenized color contrast, custom wallpaper import local only, no uncontrolled remote URLs. Original sound effects optional and off by default; no BGM.

## 16. Testing plan and evidence requirements

Use `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, adapt to repo and document exact commands. Unit tests for pure engines, pitch tables, window reducer, VFS, command parser, save migrations, algorithms, model inference, runtime schemas. Integration tests with fake IndexedDB where appropriate, controlled audio engine stubs, pointer simulations, runner test adapter only in tests. Browser tests on actual app and real runner smoke in authorized environment. Accessibility automated axe scan + manual keyboard/screen reader. Visual screenshot baselines for desktop, mobile, app states, no WebGL/reduced motion; review images, don't just generate them. No tests claiming rendered audio pitch from stub alone; use OfflineAudioContext/FFT or frequency estimation for synthesized notes and sample tuning, plus human listening on representative hardware. Verify sample rights and mapping. CI excludes private artifacts, uploads only safe test screenshots; no source code submitted by real visitors.

### Required E2E scenarios

| ID | Scenario | Pass condition |
|---|---|---|
| E01 | Cold root → skip boot → desktop | Visible desktop, welcome, direct portfolio link; no audio |
| E02 | Open About, Projects, Resume, Contact | Real data from manifest, verified links, no portrait/phone |
| E03 | Drag/resize/snap/maximize/restore/minimize windows | Correct bounds, focus and taskbar; no unreachable title bar |
| E04 | Multi-app and workspaces | CodeLab, game and Studio coexist; focus routes correctly; hidden renderers pause |
| E05 | Keyboard-only shell | Launcher, search, windows, modal escape, focus restore; no browser shortcut theft |
| E06 | Save note/code, refresh, reopen | Exact contents and supported layout persist |
| E07 | VFS import/export/trash | Valid round trip; corrupt/oversize/path traversal rejected; read-only preserved |
| E08 | Console commands | `help`, `ls`, `mkdir`, `cat`, `open`, `theme`, `game`; unknown safe error; no host shell |
| E09 | All 14 games | Every game launched, legal play and end/reset; engine fixtures cover terminal states |
| E10 | Guitar | 138 mapping tests, open/fretted notes, click-drag sweep, chord/strum, release |
| E11 | Piano | 88 pitches, black priority, glissando, chord, sustain and key release |
| E12 | Drum kit | 12 unique articulations, hi-hat choke, click and drag, animation mapping |
| E13 | Flute | 37 direct pitches, verified fingerings only, virtual breath, release |
| E14 | Harmonica | 20 correct blow/draw maps, drag, hole 7 reversal, touch, breath toggle |
| E15 | Studio interruption | Blur, cancel, resize, minimize, switch instrument, close; no stuck voices |
| E16 | Studio take | Record original notes, playback/stop, save/reopen, JSON/WAV export if implemented |
| E17 | Python | Real print/input, syntax/runtime error, timeout/stop, no leaked state, restricted origin |
| E18 | C++ | Real compile/run/input/error/timeout/cancel, capability/version, isolated jobs, limits |
| E19 | Neural network | Real model/reference comparison or explicit toy fallback; trained MNIST required for final lab gate |
| E20 | Other labs | Actual interactive controls and deterministic semantics; metrics sourced and labeled |
| E21 | Mobile | 390×844 home/app navigation, touch games and all instruments, code editor, no overflow |
| E22 | No WebGL / reduced motion / muted | All core content accessible, 2D playable alternatives, no forced motion/audio |
| E23 | Offline / asset failure | Clear statuses, shell functional, cached apps work; no fake runner results |
| E24 | Security | Output escaping, VFS limits, origin/IPC validation, no cross-session access, no secret leakage |
| E25 | Long session | No orphan workers/timers/audio, bounded memory, frame performance report |
| E26 | Static routes & print | Without JS core résumé/projects/contact; no private details or raw PDF |
| E27 | Reload/recovery | Corrupt layout safe mode, quota handling, migration preserves data, reset confirms |

### Detailed unit and property test strategy

- Window bounds property tests across random viewport sizes and resize sequences, z-order unique, focus references existing visible window. Reopen singleton no duplicate. App lifecycle cleanup asserted.
- VFS tree invariant no cycles/orphans, transaction atomicity, read-only nodes, restore name conflicts, import count/size, revision conflict. Serialization backward compatibility.
- Game invariants: card counts and uniqueness, tile sums/merge score, legal moves, deterministic seed, no mutation, invalid action unchanged, engine terminal status stable. Seed-based tests across hundreds of small games where practical. Use controlled state fixtures to reach wins/losses rather than manually play entire long games in CI. Actual browser input tests for each game.
- Music theory exhaustive maps: guitar all strings/frets, piano consecutive 21..108, flute 60..96, harmonica table, duplicate notes expected, drum articulation unique. Pointer raycast integration fixtures for rendered viewport coordinates at different DPR and sizes, high-speed sweep, black key overlaps. Audio frequency checks with known synthesized notes, no clipping and bounded polyphony, release and sustain. Confirm real sound with browser audio enabled by gesture and manual listening; autoplay rejection handled.
- ML reference numerical equivalence, no NaN, input validation, worker stale response handling. Benchmark labels exact. Lab demo deterministic expected traces; no fake external service calls.
- Execution: schema boundaries, rate limits, queue, auth capability, no leak of output between sessions, timeout and cancellation, output cap, escaped rendering, runtime versions. Real integration environment results logged with version. Use safe controlled security fixtures, independent review of sandbox; don't deploy if unverified.
- Accessibility: launcher/dialog roles, visible focus, alt text, accessible board/instrument grid, contrast checks and manual keyboard. No reliance on screenshots alone. Document known accessibility limitations (e.g. action game timing), provide alternatives.

## 17. Deployment, documentation and repository quality

Web host HTTPS, SPA rewrites only for desktop routes, static portfolio generated and served directly, assets hashed with immutable caching, correct WASM MIME and cross-origin policies. Separate Python sandbox host and separate C++ broker/runner host with documented origin and secrets. Provide `compose` or equivalent for local isolated runner only after selecting supported tool; do not run privileged public jobs from dev machine. `pnpm dev` starts shell; `pnpm dev:runner` or documented command starts authorized local execution stack, capabilities endpoint shows actual status. `pnpm build` produces web artifacts, `pnpm preview` smoke. Document how to run without runner (local features functional, C++ explicit unavailable) and how to configure verified service. No fake free API or paid account assumptions. Don't deploy or push without owner authorization. Estimate hosting qualitatively: static shell low cost; runner separate ongoing resource cost, set limits/disable if budget unavailable; no invented quotes. CI lint/typecheck/unit/build on PR, browser smoke and real runner tests in controlled environment, asset/license scan, no sensitive user files. Pin lockfile, avoid deprecated deps, document upgrades and browser support (recent Chrome/Edge/Firefox/Safari tested where available, no universal claim).

Required docs:

- `README.md`: screenshots of actual build, overview, features, architecture, quick start, controls, limitations, privacy and license.
- `BUILD_STATUS.md`: phase checklist with status `not started/in progress/passed/blocked`, exact commands/output summary, files, next step. Never mark passed on intention.
- `MIGRATION_REPORT.md`: old source removed, reusable assets retained and why, backup branch/checkpoint, old routes redirected or removed, old music assets not shipped, no unrelated changes.
- `DECISIONS.md`: ADRs for stack, window state, VFS, audio mapping, renderer budget, compiler provider, security, privacy, profile discrepancy.
- `QA_REPORT.md`: test totals actually run, environment, screenshots, performance measurements, known failures/blockers, reproduction steps. No invented metrics.
- `docs/SECURITY.md`: threat model, isolated runner/runtime, limitations and disable procedures; private incident/contact details not public unless approved.
- `docs/ASSETS.md` and `THIRD_PARTY_NOTICES.md`: every font, model, sound, dataset, package, license/attribution and generation method. Original content clearly noted.
- `docs/CONTENT_SOURCES.md`: profile facts and exact sources, dates, owner approval flags, metrics caveats, links verified/unknown. `docs/MODEL_CARD.md` for NN weights/training and wearable illustrative status.
- `docs/CONTROLS.md`: desktop, games and instruments, accessible alternatives and browser limits.
- `docs/DEPLOY.md`: build/env/runner isolation, hosting headers, offline cache, rollback, budget controls, owner approval checklist.

## 18. Execution roadmap for Codex Medium — staged, verifiable rebuild

This scope is substantial. Do not try to emit every app in one untested code generation pass. Keep this plan in repo as the authoritative specification, and make each phase an independently runnable checkpoint. Medium reasoning effort is a user preference, not a reason to skip tests. When context is constrained, update status/decisions and resume from exact next gate rather than rewriting passed modules. Every phase: inspect existing files → implement smallest working vertical slice → test → inspect rendered UI where applicable → fix → update status → proceed. Do not ask user to resolve reversible design details already decided here. Stop only for destructive/public/financial actions, missing rights/credentials or genuine blockers. Continue unrelated phases if a service is blocked. No claims of asynchronous future work; do as much as actual environment permits and report incomplete items truthfully.

| Phase | Deliverables | Exit gate |
|---|---|---|
| 0 Audit and safe rebuild | repo inspection, recovery checkpoint, baseline, migration inventory, dependency plan, privacy review | no unrelated changes lost; old app recoverable |
| 1 Shell foundation | Vite/TS, theme, registry, desktop, taskbar, window manager, focus, mobile shell, direct routes | E01–E05 basic; root no old scroll |
| 2 Profile and storage | verified content, About/Projects/Resume/Contact, VFS/Notes/Home, settings, console, search, notifications | E02/E06–E08/E26; no phone/photo/BGM |
| 3 Arcade engines I | Solitaire, 2048, Ludo, Snakes/Ladders, TicTacToe, Connect Four, Minesweeper | rules tested, full app flows |
| 4 Arcade engines II | Snake, Falling Blocks, Sudoku, Pong, Breakout, Memory, Checkers; game hub/saves | E09 all 14, pause/focus, mobile |
| 5 Audio + 3D foundation | shared audio, pointer engine, assets, guitar + piano complete | E10/E11/E15; no fake note maps |
| 6 Studio completion | drums, flute, harmonica, keyboard/accessibility, inspect cameras | E12–E15; all five play on geometry |
| 7 CodeLab | editor/files, restricted Python runtime, C++ broker/real runner integration | E17/E18 with actual execution; block public runner if unsafe |
| 8 Project Lab | neural model pipeline, pystl, FreshGate, FoG, VCS, Raunak, source labels | E19/E20; actual computations, source accuracy |
| 9 Signature polish | boot 3D, wallpaper, overview/workspaces, recording/export, algorithm workshop, monitor, PWA | E16/E23, performance budgets measured |
| 10 Production hardening | responsive, accessibility, security review, offline, tests, docs, screenshot review, deploy config | E21–E27, all mandatory release gates; no invented passes |

### Implementation sequencing details

Phase 0: inventory old components and identify previous portfolio-specific packages; don't remove Three/audio assets until reviewed. Add new route in isolated branch, reuse verified content. Run baseline tests and record existing issues separately. Choose package manager and pinned versions. Ensure original site assets not leaked into new public build. Phase 1: start window manager reducer tests, then Desktop/WindowFrame/Taskbar/Launcher; add boot skip immediately. Phase 2: public profile manifest first, static render, VFS and notes vertical slice then Home and Console; test persistence before games. Phase 3/4: implement each game as pure domain + UI, one at a time; share common game frame only after two real implementations reveal common patterns. Never add 14 cards before engines exist unless disabled status explicitly dev-only. Phase 5: prove exact pitch and hit mapping using procedural instrument first, then polish model. Phase 6: independent instrument mapping tests and audio lifecycle; don't defer mobile/pointercancel. Phase 7: editor local save and real Python first, runner security/config before actual C++ external endpoint; if blocked, continue labs and mark C++ incomplete. Phase 8: obtain model assets early; train/export offline if required, record source/metrics; remaining labs use deterministic simulations. Phase 9: integrate optional polish only after core works; performance profile after every 3D feature. Phase 10: real browser screenshots and cross-app flows, review approved public info, asset rights, code execution security, release checklist. No actual deployment without permission.

### Definition of done for every app

A real launchable app with working primary controls, loading/empty/error states, keyboard/touch where relevant, focus lifecycle, save/restore if meaningful, help, local state validation, correct semantics, no unlicensed assets, no fabricated data, tested in desktop/mobile, documented limitations. A card with a coming-soon label is not completion. A demo label is acceptable only when the feature is explicitly an illustrative project visualization, not a fake game/compiler/instrument. Optional features can remain absent rather than broken buttons. Use release gating separate from phase statuses.

## 19. Final release checklist and exact handoff

Before calling AryanOS 1.0 complete, confirm:

- [ ] Old scrolling portfolio, morph choreography and background music removed from active application; old code recoverable; no unrelated files damaged.
- [ ] Desktop boot/skipping, launcher, taskbar, multi-window manager, snap, workspaces, settings, local storage, search, virtual terminal and recovery work.
- [ ] Profile manifest matches attached résumé, real GitHub/PyPI links; LinkedIn/X limitations recorded, owner approval of contact/public PDF; no personal photo/phone.
- [ ] All 14 listed games genuinely playable and tested, no external dependencies required at gameplay time except cached assets.
- [ ] All 5 instruments real geometry, click-drag and touch input, correct notes and release, 2D accessible fallback, no dropdown note selection, no soundtrack.
- [ ] CodeLab actual Python interpreter and C++ compiler execution verified in intended setup, errors/cancel/limits, threat review and privacy notice; no unsafe host execution.
- [ ] Neural network real inference with reproducible weights or explicitly blocked final gate; all other Project Lab experiences functional, correct source labels and limitations.
- [ ] Responsive shell and direct HTML recruiter routes, keyboard and screen reader basics, motion/audio/WebGL fallbacks, actual screenshots reviewed.
- [ ] Performance/long-session measurements and test results recorded, no unresolved critical defects; known issues honest.
- [ ] Dependencies pinned, CI, licenses, reproducible asset pipeline, runner setup, safe deployment instructions, no secrets or private source files.
- [ ] No public deploy, payment, paid service subscription or destructive Git action without owner authorization.

Final response from coding agent should be concise but concrete: 1) architecture/feature summary; 2) exact local run commands; 3) what was replaced/reused; 4) test commands/results and actual screenshots; 5) runner configuration and security limitations; 6) remaining blockers and exact next action; 7) changed files or commit IDs if committed. Do not say “fully working” if any mandatory gate is untested or blocked. Never claim actual 100/100 score or perfect performance.

## 20. Source ledger and technical references

Checked public content and supplied material as of 12 Dec 2026. The source list is not a claim of full repository audit; inspect exact current files during implementation. Keep source facts separate from design recommendations and generated demo data.

| Source | Use / status |
|---|---|
| `Aryan Singh Resume(2).pdf` (owner supplied) | Primary profile, achievements, roles, reported metrics, embedded links; private original must not ship |
| https://github.com/Aryan47-bit | Public profile/pinned repos accessible; AI/ML and low-latency systems interests |
| https://github.com/Aryan47-bit/pystl | Public repository identity verified |
| https://pypi.org/project/pystl-cpp/ | Package description and published benchmark numbers, C++17 vs résumé C++20 discrepancy |
| https://github.com/Aryan47-bit/Parkinsons-FoG-Detection | Public repo identity, ESP32/MPU6050/INT8 TFLite Micro context; verify model files and metric definitions |
| https://github.com/Aryan47-bit/Neural-Network-from-Numpy | Architecture and He initialization description; trained weights availability not yet established |
| https://github.com/Aryan47-bit/Local-Version-Control-System | Repo description and prototype/hash details |
| https://github.com/Aarush-300/FreshGate | Public team repo verified; inspect architecture before exact live claims |
| https://www.linkedin.com/in/aryan-withonea/ | Full page inaccessible; indexed public snippet corroborates Roboforge runner-up and team work, no full profile verification |
| https://x.com/AryanWithOneA | Supplied link, full page inaccessible; no invented posts or bio |
| https://leetcode.com/u/AryanSingh2007/ | Embedded résumé link, not independently verified |
| https://raunakmsit.vercel.app/ | Embedded résumé link, live availability not independently verified |
| https://pyodide.org/en/stable/usage/keyboard-interrupts.html | Official interrupt documentation; SharedArrayBuffer requirements; use pinned-version docs |
| https://pyodide.org/en/stable/usage/webworker.html | Worker pattern; not sufficient security isolation by itself |
| https://github.com/engineer-man/piston | Runner documentation; public API access restricted since Feb 2026; no free endpoint assumption |
| https://threejs.org/docs/ ; https://r3f.docs.pmnd.rs/ | Verify current APIs and compatible versions at implementation |
| https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API | Web Audio reference; verify browser behaviors |
| https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events | Pointer capture and touch event reference |
| https://www.w3.org/TR/WCAG22/ | Accessibility target; actual compliance requires testing |

Other technical choices (window dimensions, color palette, game variants, C Richter harmonica, 22-fret electric guitar, monophonic flute, recording workflow, Vite stack and execution limits) are proposed design defaults, not facts about Aryan or existing repo. Validate exact flute fingering chart and licensed sound/model sources during implementation. No model assets, audio samples, compiler service or trained weights are included in this Markdown itself. This is a detailed implementation contract, not the built website.

---

**End of AryanOS master implementation plan.**
