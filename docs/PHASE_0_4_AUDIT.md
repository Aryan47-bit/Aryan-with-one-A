# Phase 0–4 audit · 13 December 2026

Reviewed the specification, shell, session persistence, virtual filesystem, Console, Home, Notes, 14 game engines and their UI bindings. The phase table previously overstated completion.

| Phase | Assessment | Evidence and remaining work |
|---|---|---|
| 0 | Passed | Recovery tag exists. Branch history preserves the prior site. Migration inventory and pinned dependencies exist. |
| 1 | Basic gate passed | Window geometry, focus, workspaces, settings, boot skip and direct pages have browser coverage. Multi-instance windows remain unsupported. App-specific lifecycle needs coverage as more apps arrive. |
| 2 | Incomplete | Home creates, opens and trashes files. Backup import now validates paths and stages mutations. Full copy/paste UI, multi-selection, sorting, ZIP backup, file import/preview and revision-aware multi-tab transactions are missing. Notes opens without reading activeNoteId and edits the independent scratchpad, so Home-to-Notes editing fails the exact-content requirement. |
| 3 | Incomplete | Seven engines exist and launch. The tests exercise selected moves but do not prove every listed terminal, invalid-move and accessibility case. Solitaire lacks draw-three. Ludo UI uses two-player initialization and needs a clearly documented ruleset and player-count control. Minesweeper engine has chording, but its UI needs full chord, keyboard and timer coverage. |
| 4 | Incomplete | Seven engines exist and launch. Falling Blocks immediately locks on a blocked downward tick, with no lock delay or reset cap. Checkers lacks a draw rule. Sudoku ships two puzzles without uniqueness evidence or difficulty provenance. Game save loading accepts arbitrary objects after a shallow check. |

## Storage and integration findings

- Fixed filesystem snapshot validation for duplicate IDs, duplicate sibling names, invalid file sizes, broken parents and cycles. Added a regression test. Per-game schema validation remains open.
- Earlier repairs prevent recursive copy into descendants, omit nested Trash contents from exports, add atomic backup import and ensure independent IndexedDB reads for session and files.
- Current export/import preserves files. Empty directories and ZIP interchange remain missing.
- Concurrent tabs each hold an independent filesystem snapshot and can overwrite changes. Optimistic revisions are currently checked in memory only.
- The launcher searches registered app names and keywords. It does not index project titles, files or settings.
- Notifications are bounded in memory. Persistence and DND preference restoration remain open.
- Console supports a subset of required commands. Missing commands include game launch, task inspection and termination, uptime, manual pages and export integration. Compiler commands await CodeLab.
- Public content still uses the previous manifest. The updated résumé and source verification flags require review. Public email remains withheld.

## Arcade findings

All 14 launchers opened in Chromium. A Tic-Tac-Toe board restored on reopening. These smoke checks do not establish complete rules or end states.

| Game | Additional acceptance evidence needed |
|---|---|
| Solitaire | Move legality, recycle ordering, full undo and win fixtures, draw-three |
| 2048 | Four directions, touch swipe, no-change RNG, loss and continuation |
| Ludo | Every player offset, captures and safe cells, exact finish, turn pass, save mid-turn |
| Snakes and Ladders | Exact win, overshoot fixture, mapping and multiplayer UI |
| Tic-Tac-Toe | All eight winning lines, exhaustive hard-AI legal states |
| Connect Four | Both diagonal directions, full columns, draw and bounded AI |
| Minesweeper | Flood, chord loss, complete win, timer and dense-grid keyboard |
| Snake | Vacating tail, full-board win, focus and restored-state validation |
| Falling Blocks | Lock delay, reset cap, buffer, kicks, seven-bag and terminal fixtures |
| Sudoku | Unique solutions, puzzle provenance, locked cells and save validation |
| Pong | Frame-rate equivalence, bounded AI, collision tunneling, touch |
| Breakout | Corner resolution, one-hit-per-step, full clear and lives |
| Memory | Reset during pending resolution, saved pending pair and all pairs |
| Checkers | Mandatory chains, promotion ending turn, backward king, draw |

## Visual review

The date and time now occupy separate flex items with tabular numerals. Desktop controls use Segoe UI with IBM Plex Sans fallback. Shared theme aliases repair the colors used by the newer apps. Chromium captures were inspected at desktop and mobile sizes in the preceding repair pass.

## Tests

Current unit run passed 32 tests. TypeScript passed after snapshot validation. The test names in the earlier Arcade suites sometimes describe more cases than their assertions implement. Treat the assertions and fixtures as the evidence. Cross-browser findings are recorded in QA_REPORT.md.
