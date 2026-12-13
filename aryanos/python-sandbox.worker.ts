import { sanitizeOutput, type RunResult } from "./codelab-contract";

interface PyodideInstance {
  version: string;
  runPythonAsync: (code: string, options?: { globals?: unknown }) => Promise<unknown>;
  setStdout: (opts: { batched: (text: string) => void }) => void;
  setStderr: (opts: { batched: (text: string) => void }) => void;
  setStdin: (opts: { stdin: () => string | null }) => void;
  globals: { get: (name: string) => unknown };
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.mjs";

async function getPyodide(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const mod = (await import(/* @vite-ignore */ PYODIDE_URL)) as {
        loadPyodide: (opts?: { indexURL?: string }) => Promise<PyodideInstance>;
      };
      return mod.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/",
      });
    })();
  }
  return pyodidePromise;
}

self.onmessage = async (event: MessageEvent<{ id: string; source: string; stdin: string }>) => {
  const { id, source, stdin } = event.data;
  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];

  let py: PyodideInstance;
  try {
    self.postMessage({ id, status: "running", progress: "Loading Python runtime (Pyodide)..." });
    py = await getPyodide();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load Pyodide runtime.";
    const result: RunResult = {
      id,
      status: "unavailable",
      stdout: "",
      stderr: `Python runtime unavailable: ${msg}`,
      exitCode: null,
      truncated: false,
    };
    self.postMessage(result);
    return;
  }

  const stdinLines = stdin.length > 0 ? stdin.split(/\r?\n/) : [];
  let stdinCursor = 0;

  py.setStdout({ batched: (txt) => stdoutLines.push(txt) });
  py.setStderr({ batched: (txt) => stderrLines.push(txt) });
  py.setStdin({
    stdin: () => {
      if (stdinCursor >= stdinLines.length) return null;
      return stdinLines[stdinCursor++];
    },
  });

  const t0 = performance.now();
  try {
    await py.runPythonAsync(source);
    const runMs = Math.round(performance.now() - t0);
    const clean = sanitizeOutput(stdoutLines.join("\n"), stderrLines.join("\n"));
    const result: RunResult = {
      id,
      status: clean.truncated ? "output_limit" : "ok",
      stdout: clean.stdout,
      stderr: clean.stderr,
      exitCode: 0,
      runMs,
      truncated: clean.truncated,
      runtimeVersion: `CPython / Pyodide ${py.version}`,
    };
    self.postMessage(result);
  } catch (err) {
    const runMs = Math.round(performance.now() - t0);
    const errText = err instanceof Error ? err.message : String(err);
    const clean = sanitizeOutput(
      stdoutLines.join("\n"),
      [...stderrLines, errText].filter(Boolean).join("\n"),
    );
    const result: RunResult = {
      id,
      status: "runtime_error",
      stdout: clean.stdout,
      stderr: clean.stderr,
      exitCode: 1,
      runMs,
      truncated: clean.truncated,
      runtimeVersion: `CPython / Pyodide ${py.version}`,
    };
    self.postMessage(result);
  }
};
