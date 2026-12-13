import http from "node:http";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ALLOWED_STDS = new Set(["-std=c++17", "-std=c++20"]);

function runProcess(cmd, args, { cwd, stdin = "", timeoutMs = 3000, maxOutput = 65536 }) {
  return new Promise((resolve) => {
    const child = execFile(
      cmd,
      args,
      {
        cwd,
        timeout: timeoutMs,
        maxBuffer: maxOutput * 2,
        windowsHide: true,
        shell: false,
      },
      (error, stdout, stderr) => {
        const errAny = error;
        const timedOut = Boolean(errAny && errAny.killed);
        const exitCode =
          typeof errAny?.code === "number" ? errAny.code : error ? 1 : 0;
        resolve({
          code: exitCode,
          signal: timedOut ? "SIGKILL" : null,
          stdout: String(stdout ?? "").slice(0, maxOutput),
          stderr: timedOut
            ? `Process timed out after ${timeoutMs}ms.\n${String(stderr ?? "")}`.slice(0, maxOutput)
            : String(stderr ?? "").slice(0, maxOutput),
        });
      },
    );
    if (stdin && child.stdin) {
      child.stdin.write(stdin);
    }
    child.stdin?.end();
  });
}

export function createLocalRunnerHandler(env = process.env) {
  const compiler = env.CPP_COMPILER || "g++";

  return async function handle(req, res) {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method !== "POST" || url.pathname !== "/execute") {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    const chunks = [];
    for await (const c of req) chunks.push(c);
    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }

    const source = body?.files?.[0]?.content;
    if (typeof source !== "string") {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Missing main.cpp source" }));
      return;
    }

    const stdArg = ALLOWED_STDS.has(body?.args?.[0]) ? body.args[0] : "-std=c++17";
    const stdin = typeof body?.stdin === "string" ? body.stdin : "";
    const dir = await mkdtemp(join(tmpdir(), "aryanos-cpp-"));
    const srcPath = join(dir, "main.cpp");
    const binPath = join(dir, process.platform === "win32" ? "main.exe" : "main");

    try {
      await writeFile(srcPath, source, "utf8");
      const compile = await runProcess(
        compiler,
        [stdArg, "-O2", "-Wall", srcPath, "-o", binPath],
        { cwd: dir, timeoutMs: 10000 },
      );

      if (compile.code !== 0) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            version: "local g++",
            compile,
            run: { code: compile.code, stdout: "", stderr: "" },
          }),
        );
        return;
      }

      const run = await runProcess(binPath, [], {
        cwd: dir,
        stdin,
        timeoutMs: 3000,
      });

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          version: "local g++",
          compile: { code: 0, stdout: "", stderr: compile.stderr },
          run,
        }),
      );
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.env.LOCAL_DEV_RUNNER !== "true") {
    console.error("Refusing to start local C++ runner without LOCAL_DEV_RUNNER=true.");
    process.exit(1);
  }
  const port = Number(process.env.RUNNER_PORT ?? 2000);
  const server = http.createServer(createLocalRunnerHandler());
  server.listen(port, "127.0.0.1", () => {
    console.log(`Local dev C++ runner listening on http://127.0.0.1:${port}`);
  });
}
