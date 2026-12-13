# AryanOS Security & Privacy Architecture

## Client & Virtual Filesystem (VFS)
- AryanOS runs strictly inside the browser (`aryanos-v1` IndexedDB namespace). It has no host OS shell or host filesystem access unless a visitor explicitly exports or imports files via browser controls.
- VFS paths reject `..` traversal, slashes in filenames, and control characters (`aryanos/vfs.ts`). Read-only `/system` and `/portfolio` subtrees cannot be modified or deleted.
- Console (`aryanos/console.ts`) uses a quote-aware tokenizer and a recursive-descent arithmetic parser (`safeCalc`) with no `eval`.

## CodeLab Execution Boundaries
- **Python**: Executes in a dedicated Web Worker (`aryanos/python-sandbox.worker.ts`) with Pyodide loaded lazily on run, output sanitized of ANSI/OSC sequences, and a 64 KiB combined output cap. Stopping or timing out terminates the worker.
- **C++**: Never executes on the static web host or via shell interpolation. Requests pass through `server/runner-broker.mjs` which validates allowlisted languages (`cpp17`, `cpp20`), enforces 32 KiB source and 8 KiB stdin limits, enforces per-session job isolation (`X-CodeLab-Session`), and forwards structured JSON to an isolated runner (`RUNNER_BASE_URL`).
- **Residual Risks**: Browser Pyodide runs in a same-origin worker unless deployed on a separate opaque/sandbox origin; no secrets or privileged credentials should ever be stored in client-side `localStorage` or `VITE_*` env vars.

## Incident Disable Switch
Set `RUNNER_ENABLED=false` on the broker environment and restart `server/runner-broker.mjs` to disable all remote C++ execution immediately.
