import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import {
  validateRunRequest,
  sanitizeOutput,
  CODELAB_LIMITS,
} from "./codelab-contract.ts";
import { createBrokerHandler } from "../server/runner-broker.mjs";

test("validateRunRequest enforces allowlist and byte limits", () => {
  const valid = validateRunRequest({
    id: "run-1",
    language: "python",
    source: "print(1)",
    stdin: "",
  });
  assert.equal(valid.language, "python");

  assert.throws(
    () =>
      validateRunRequest({
        id: "run-2",
        language: "bash",
        source: "ls",
        stdin: "",
      }),
    /Unsupported language/,
  );

  assert.throws(
    () =>
      validateRunRequest({
        id: "run-3",
        language: "cpp17",
        source: "a".repeat(CODELAB_LIMITS.maxSourceBytes + 1),
        stdin: "",
      }),
    /32 KiB/,
  );
});

test("sanitizeOutput strips ANSI escapes and truncates over 64 KiB", () => {
  const clean = sanitizeOutput("\x1b[31mhello\x1b[0m", "\x1b]0;title\x07err");
  assert.equal(clean.stdout, "hello");
  assert.equal(clean.stderr, "err");
  assert.equal(clean.truncated, false);

  const big = sanitizeOutput("x".repeat(70000), "y".repeat(1000));
  assert.equal(big.truncated, true);
  assert.ok(big.stdout.length + big.stderr.length <= CODELAB_LIMITS.maxOutputBytes);
});

function invokeBroker(handler, { method, url, headers = {}, body }) {
  return new Promise((resolve) => {
    const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
    req.method = method;
    req.url = url;
    req.headers = headers;
    let statusCode = 200;
    const chunks = [];
    const res = {
      writeHead(code) {
        statusCode = code;
      },
      end(data) {
        if (data) chunks.push(data);
        const text = chunks.join("");
        resolve({ statusCode, json: text ? JSON.parse(text) : null });
      },
    };
    handler(req, res);
  });
}

test("runner broker reports unavailable when disabled and isolates sessions when enabled", async () => {
  const disabledHandler = createBrokerHandler({ RUNNER_ENABLED: "false" });
  const cap0 = await invokeBroker(disabledHandler, {
    method: "GET",
    url: "/api/capabilities",
  });
  assert.equal(cap0.statusCode, 200);
  assert.equal(cap0.json.available, false);

  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      version: "13.2.0",
      compile: { code: 0, stderr: "" },
      run: { code: 0, stdout: "sum=15\n", stderr: "" },
    }),
  });
  const enabledHandler = createBrokerHandler(
    {
      RUNNER_ENABLED: "true",
      RUNNER_BASE_URL: "http://runner.internal:2000",
    },
    mockFetch,
  );

  const cap1 = await invokeBroker(enabledHandler, {
    method: "GET",
    url: "/api/capabilities",
  });
  assert.equal(cap1.json.available, true);

  const runRes = await invokeBroker(enabledHandler, {
    method: "POST",
    url: "/api/runs",
    headers: { "x-codelab-session": "session-alpha-1234" },
    body: { id: "r1", language: "cpp17", source: "int main(){}", stdin: "5 10" },
  });
  assert.equal(runRes.statusCode, 200);
  assert.equal(runRes.json.status, "ok");
  assert.equal(runRes.json.stdout, "sum=15\n");

  // Another session cannot read session-alpha's job
  const crossSession = await invokeBroker(enabledHandler, {
    method: "GET",
    url: `/api/runs/${runRes.json.id}`,
    headers: { "x-codelab-session": "session-beta-9999" },
  });
  assert.equal(crossSession.statusCode, 404);
});

import http from "node:http";
import { createLocalRunnerHandler } from "../server/local-cpp-runner.mjs";

test("real C++ runner + broker compiles, runs stdin, catches syntax/runtime errors, and times out loops", async (t) => {
  const runnerServer = http.createServer(createLocalRunnerHandler());
  await new Promise((r) => runnerServer.listen(0, "127.0.0.1", r));
  t.after(() => runnerServer.close());
  const runnerPort = runnerServer.address().port;

  const brokerServer = http.createServer(
    createBrokerHandler({
      RUNNER_ENABLED: "true",
      RUNNER_BASE_URL: `http://127.0.0.1:${runnerPort}`,
    }),
  );
  await new Promise((r) => brokerServer.listen(0, "127.0.0.1", r));
  t.after(() => brokerServer.close());
  const brokerUrl = `http://127.0.0.1:${brokerServer.address().port}`;
  const headers = {
    "Content-Type": "application/json",
    "X-CodeLab-Session": "integration-session-1",
  };

  // 1. Valid C++17 std::cin sum
  const okRes = await fetch(`${brokerUrl}/api/runs`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: "cpp-ok",
      language: "cpp17",
      source: '#include <iostream>\nint main(){int a,b; std::cin>>a>>b; std::cout<<"sum="<<(a+b)<<std::endl; return 0;}',
      stdin: "17 25",
    }),
  }).then((r) => r.json());
  assert.equal(okRes.status, "ok");
  assert.match(okRes.stdout, /sum=42/);

  // 2. Compile error
  const errRes = await fetch(`${brokerUrl}/api/runs`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: "cpp-err",
      language: "cpp20",
      source: "int main() { broken_syntax }",
      stdin: "",
    }),
  }).then((r) => r.json());
  assert.equal(errRes.status, "compile_error");
  assert.ok(errRes.stderr.length > 0);

  // 3. Nonzero runtime exit
  const nzRes = await fetch(`${brokerUrl}/api/runs`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: "cpp-nz",
      language: "cpp17",
      source: "int main() { return 3; }",
      stdin: "",
    }),
  }).then((r) => r.json());
  assert.equal(nzRes.status, "runtime_error");
  assert.equal(nzRes.exitCode, 3);

  // 4. Infinite loop timeout
  const toRes = await fetch(`${brokerUrl}/api/runs`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: "cpp-timeout",
      language: "cpp17",
      source: "int main() { volatile int x = 0; while(true) { x++; } return x; }",
      stdin: "",
    }),
  }).then((r) => r.json());
  assert.equal(toRes.status, "timeout");
});
