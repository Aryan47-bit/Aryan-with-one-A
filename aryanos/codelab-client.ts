import {
  CODELAB_LIMITS,
  validateRunRequest,
  type RunRequest,
  type RunResult,
  type RunnerCapabilities,
} from "./codelab-contract";

const API_BASE = (import.meta.env.VITE_RUNNER_API_BASE ?? "").replace(/\/$/, "");
let activeWorker: Worker | null = null;
const SESSION_TOKEN =
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;

export function stopActiveExecution() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

export function runPythonInSandbox(
  req: RunRequest,
  onProgress?: (msg: string) => void,
): Promise<RunResult> {
  validateRunRequest(req);
  stopActiveExecution();

  return new Promise((resolve) => {
    const worker = new Worker(
      new URL("./python-sandbox.worker.ts", import.meta.url),
      { type: "module" },
    );
    activeWorker = worker;

    const timer = setTimeout(() => {
      stopActiveExecution();
      resolve({
        id: req.id,
        status: "timeout",
        stdout: "",
        stderr: `Execution timed out after ${CODELAB_LIMITS.pythonTimeoutMs / 1000}s.`,
        exitCode: null,
        truncated: false,
      });
    }, CODELAB_LIMITS.pythonTimeoutMs + 15000); // allow initial Pyodide download

    worker.onmessage = (e: MessageEvent<RunResult | { id: string; status: string; progress?: string }>) => {
      const msg = e.data;
      if ("progress" in msg && msg.progress) {
        onProgress?.(msg.progress);
        return;
      }
      clearTimeout(timer);
      if (activeWorker === worker) activeWorker = null;
      resolve(msg as RunResult);
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      if (activeWorker === worker) activeWorker = null;
      resolve({
        id: req.id,
        status: "runtime_error",
        stdout: "",
        stderr: err.message || "Python worker crashed.",
        exitCode: 1,
        truncated: false,
      });
    };

    worker.postMessage({ id: req.id, source: req.source, stdin: req.stdin });
  });
}

export async function fetchRunnerCapabilities(): Promise<RunnerCapabilities> {
  try {
    const res = await fetch(`${API_BASE}/api/capabilities`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as RunnerCapabilities;
  } catch {
    return {
      available: false,
      languages: [],
      limits: {
        maxSourceBytes: CODELAB_LIMITS.maxSourceBytes,
        maxStdinBytes: CODELAB_LIMITS.maxStdinBytes,
        maxOutputBytes: CODELAB_LIMITS.maxOutputBytes,
        runTimeoutMs: CODELAB_LIMITS.cppTimeoutMs,
      },
      reason:
        "C++ execution broker is not running. Python executes locally in the browser; C++ requires the isolated runner broker.",
    };
  }
}

export async function runCppRemote(req: RunRequest): Promise<RunResult> {
  validateRunRequest(req);
  try {
    const res = await fetch(`${API_BASE}/api/runs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CodeLab-Session": SESSION_TOKEN,
      },
      body: JSON.stringify(req),
    });
    const data = (await res.json()) as RunResult & { error?: string };
    if (!res.ok) {
      return {
        id: req.id,
        status: res.status === 503 ? "unavailable" : "runtime_error",
        stdout: "",
        stderr: data.stderr || data.error || `Runner returned HTTP ${res.status}`,
        exitCode: null,
        truncated: false,
      };
    }
    return data;
  } catch {
    return {
      id: req.id,
      status: "unavailable",
      stdout: "",
      stderr: "C++ runner service unavailable.",
      exitCode: null,
      truncated: false,
    };
  }
}
