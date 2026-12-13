export type Language = "python" | "cpp17" | "cpp20";

export type RunStatus =
  | "queued"
  | "compiling"
  | "running"
  | "ok"
  | "compile_error"
  | "runtime_error"
  | "timeout"
  | "cancelled"
  | "output_limit"
  | "unavailable";

export interface RunRequest {
  id: string;
  language: Language;
  source: string;
  stdin: string;
}

export interface RunResult {
  id: string;
  status: RunStatus;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  compileMs?: number;
  runMs?: number;
  truncated: boolean;
  runtimeVersion?: string;
}

export interface RunnerCapabilities {
  available: boolean;
  languages: Array<{
    id: Language;
    label: string;
    version: string;
  }>;
  limits: {
    maxSourceBytes: number;
    maxStdinBytes: number;
    maxOutputBytes: number;
    runTimeoutMs: number;
  };
  reason?: string;
}

export const CODELAB_LIMITS = {
  maxSourceBytes: 32 * 1024, // 32 KiB
  maxStdinBytes: 8 * 1024, // 8 KiB
  maxOutputBytes: 64 * 1024, // 64 KiB
  pythonTimeoutMs: 3000,
  cppTimeoutMs: 12000,
} as const;

export const ALLOWED_LANGUAGES: ReadonlySet<Language> = new Set([
  "python",
  "cpp17",
  "cpp20",
]);

function byteLen(s: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(s).length;
  }
  return s.length;
}

export function validateRunRequest(input: unknown): RunRequest {
  if (!input || typeof input !== "object") {
    throw new Error("Invalid run request payload.");
  }
  const obj = input as Record<string, unknown>;
  if (typeof obj.id !== "string" || obj.id.length < 1 || obj.id.length > 64) {
    throw new Error("Invalid request ID.");
  }
  if (
    typeof obj.language !== "string" ||
    !ALLOWED_LANGUAGES.has(obj.language as Language)
  ) {
    throw new Error("Unsupported language.");
  }
  if (typeof obj.source !== "string") {
    throw new Error("Source code must be a string.");
  }
  if (byteLen(obj.source) > CODELAB_LIMITS.maxSourceBytes) {
    throw new Error("Source exceeds 32 KiB limit.");
  }
  const stdin = typeof obj.stdin === "string" ? obj.stdin : "";
  if (byteLen(stdin) > CODELAB_LIMITS.maxStdinBytes) {
    throw new Error("Stdin exceeds 8 KiB limit.");
  }
  return {
    id: obj.id,
    language: obj.language as Language,
    source: obj.source,
    stdin,
  };
}

/**
 * Strip ANSI/OSC terminal escape sequences and enforce combined 64 KiB cap.
 */
export function sanitizeOutput(
  stdoutRaw: string,
  stderrRaw: string,
  maxBytes = CODELAB_LIMITS.maxOutputBytes,
): { stdout: string; stderr: string; truncated: boolean } {
  const stripAnsi = (s: string) =>
    s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").replace(/\x1b\][^\x07]*\x07/g, "");
  let stdout = stripAnsi(stdoutRaw);
  let stderr = stripAnsi(stderrRaw);
  let truncated = false;

  const total = byteLen(stdout) + byteLen(stderr);
  if (total > maxBytes) {
    truncated = true;
    const half = Math.floor(maxBytes / 2);
    if (byteLen(stdout) > half) stdout = stdout.slice(0, half);
    const remaining = Math.max(0, maxBytes - byteLen(stdout));
    if (byteLen(stderr) > remaining) stderr = stderr.slice(0, remaining);
  }
  return { stdout, stderr, truncated };
}
