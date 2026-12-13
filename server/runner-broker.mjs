import http from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import {
  CODELAB_LIMITS,
  sanitizeOutput,
  validateRunRequest,
} from "../aryanos/codelab-contract.ts";

export function createBrokerHandler(
  env = process.env,
  fetchImpl = globalThis.fetch,
) {
  const enabled = env.RUNNER_ENABLED === "true" && Boolean(env.RUNNER_BASE_URL);
  const baseUrl = (env.RUNNER_BASE_URL ?? "").replace(/\/$/, "");
  const token = env.RUNNER_TOKEN ?? "";
  const allowedOrigin = env.ALLOWED_WEB_ORIGIN ?? "";
  const maxConcurrency = Math.max(1, Number(env.RUNNER_MAX_CONCURRENCY ?? 2));

  let activeJobs = 0;
  const jobs = new Map(); // id -> { sessionId, result, expiresAt }

  function pruneExpired() {
    const now = Date.now();
    for (const [id, entry] of jobs.entries()) {
      if (entry.expiresAt <= now) jobs.delete(id);
    }
  }

  function corsHeaders(reqOrigin) {
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    };
    if (allowedOrigin && reqOrigin === allowedOrigin) {
      headers["Access-Control-Allow-Origin"] = allowedOrigin;
      headers["Access-Control-Allow-Headers"] = "Content-Type, X-CodeLab-Session";
      headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS";
    }
    return headers;
  }

  return async function handle(req, res) {
    pruneExpired();
    const url = new URL(req.url ?? "/", "http://localhost");
    const headers = corsHeaders(req.headers.origin);

    if (req.method === "OPTIONS") {
      res.writeHead(204, headers);
      res.end();
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/capabilities") {
      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          available: enabled,
          languages: enabled
            ? [
                { id: "cpp17", label: "C++17", version: "g++ (configured runner)" },
                { id: "cpp20", label: "C++20", version: "g++ (configured runner)" },
              ]
            : [],
          limits: {
            maxSourceBytes: CODELAB_LIMITS.maxSourceBytes,
            maxStdinBytes: CODELAB_LIMITS.maxStdinBytes,
            maxOutputBytes: CODELAB_LIMITS.maxOutputBytes,
            runTimeoutMs: CODELAB_LIMITS.cppTimeoutMs,
          },
          reason: enabled
            ? undefined
            : "C++ runner service is not enabled on this server (RUNNER_ENABLED=true and RUNNER_BASE_URL required).",
        }),
      );
      return;
    }

    const sessionId = String(req.headers["x-codelab-session"] ?? "");
    if (!sessionId || sessionId.length < 8) {
      res.writeHead(401, headers);
      res.end(JSON.stringify({ error: "Missing session capability." }));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/runs") {
      if (!enabled) {
        res.writeHead(503, headers);
        res.end(
          JSON.stringify({
            status: "unavailable",
            stderr: "C++ execution service is not configured.",
          }),
        );
        return;
      }

      if (activeJobs >= maxConcurrency) {
        res.writeHead(429, headers);
        res.end(JSON.stringify({ error: "Runner busy; please retry shortly." }));
        return;
      }

      const chunks = [];
      let totalBytes = 0;
      for await (const chunk of req) {
        totalBytes += chunk.length;
        if (totalBytes > 64 * 1024) {
          res.writeHead(413, headers);
          res.end(JSON.stringify({ error: "Request payload too large." }));
          return;
        }
        chunks.push(chunk);
      }

      let parsed;
      try {
        parsed = validateRunRequest(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (err) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : "Bad request" }));
        return;
      }

      if (parsed.language === "python") {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: "Python runs in the browser sandbox." }));
        return;
      }

      activeJobs++;
      const jobId = randomUUID();
      try {
        const stdFlag = parsed.language === "cpp20" ? "c++20" : "c++17";
        const upstreamRes = await fetchImpl(`${baseUrl}/execute`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            language: "cpp",
            version: "*",
            files: [{ name: "main.cpp", content: parsed.source }],
            stdin: parsed.stdin,
            args: [`-std=${stdFlag}`],
            compile_timeout: 10000,
            run_timeout: 3000,
          }),
        });

        if (!upstreamRes.ok) {
          res.writeHead(502, headers);
          res.end(JSON.stringify({ status: "unavailable", stderr: "Upstream runner error." }));
          return;
        }

        const data = await upstreamRes.json();
        const compileErr = data.compile?.stderr ?? "";
        const compileFailed = Boolean(data.compile && data.compile.code !== 0);
        const runStdout = data.run?.stdout ?? "";
        const runStderr = compileFailed ? compileErr : (data.run?.stderr ?? "");
        const clean = sanitizeOutput(runStdout, runStderr);
        const exitCode = compileFailed ? (data.compile?.code ?? 1) : (data.run?.code ?? 0);

        const result = {
          id: jobId,
          status: compileFailed
            ? "compile_error"
            : data.run?.signal === "SIGKILL"
              ? "timeout"
              : exitCode !== 0
                ? "runtime_error"
                : clean.truncated
                  ? "output_limit"
                  : "ok",
          stdout: clean.stdout,
          stderr: clean.stderr,
          exitCode,
          truncated: clean.truncated,
          runtimeVersion: data.version ? `C++ (${data.version})` : "C++",
        };
        jobs.set(jobId, { sessionId, result, expiresAt: Date.now() + 5 * 60 * 1000 });
        res.writeHead(200, headers);
        res.end(JSON.stringify(result));
      } finally {
        activeJobs--;
      }
      return;
    }

    const match = url.pathname.match(/^\/api\/runs\/([a-zA-Z0-9-]+)$/);
    if (match) {
      const entry = jobs.get(match[1]);
      if (!entry || entry.sessionId !== sessionId) {
        res.writeHead(404, headers);
        res.end(JSON.stringify({ error: "Job not found." }));
        return;
      }
      if (req.method === "GET") {
        res.writeHead(200, headers);
        res.end(JSON.stringify(entry.result));
        return;
      }
      if (req.method === "DELETE") {
        jobs.delete(match[1]);
        res.writeHead(200, headers);
        res.end(JSON.stringify({ cancelled: true }));
        return;
      }
    }

    res.writeHead(404, headers);
    res.end(JSON.stringify({ error: "Not found." }));
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787);
  const host = process.env.HOST ?? "127.0.0.1";
  const server = http.createServer(createBrokerHandler());
  server.listen(port, host, () => {
    console.log(`CodeLab C++ broker listening on http://${host}:${port}`);
  });
}
