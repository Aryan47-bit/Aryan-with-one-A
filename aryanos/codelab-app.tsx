import { useEffect, useRef, useState } from "react";
import { Play, Square, Save, FilePlus } from "lucide-react";
import { useOS } from "./session";
import {
  fetchRunnerCapabilities,
  runCppRemote,
  runPythonInSandbox,
  stopActiveExecution,
} from "./codelab-client";
import type {
  Language,
  RunResult,
  RunnerCapabilities,
} from "./codelab-contract";

const TEMPLATES: Record<string, { lang: Language; code: string; stdin: string }> = {
  "Python: Hello": {
    lang: "python",
    code: 'name = input("Name: ") if False else "AryanOS"\nprint(f"Hello from {name}!")\n',
    stdin: "",
  },
  "Python: Sum Stdin": {
    lang: "python",
    code: "import sys\nnums = [int(x) for x in sys.stdin.read().split()]\nprint('Sum:', sum(nums))\n",
    stdin: "10 20 30",
  },
  "C++17: Sum Stdin": {
    lang: "cpp17",
    code: '#include <iostream>\n\nint main() {\n    int a = 0, b = 0;\n    if (std::cin >> a >> b) {\n        std::cout << "Sum: " << (a + b) << "\\n";\n    }\n    return 0;\n}\n',
    stdin: "17 25",
  },
};

export function CodeLabApp() {
  const vfs = useOS((s) => s.vfs);
  useOS((s) => s.vfsRev);
  const bumpVfs = useOS((s) => s.bumpVfs);
  const notify = useOS((s) => s.notify);

  const codeDir = vfs.resolvePath("/home/guest/Code");
  const files = codeDir ? vfs.list(codeDir.id).filter((f) => f.kind === "file") : [];

  const [activeId, setActiveId] = useState<string>(files[0]?.id ?? "");
  const [source, setSource] = useState<string>(() =>
    files[0] ? vfs.read(files[0].id) : TEMPLATES["Python: Hello"].code,
  );
  const [stdin, setStdin] = useState("");
  const [language, setLanguage] = useState<Language>(() =>
    files[0]?.name.endsWith(".cpp") ? "cpp17" : "python",
  );
  const [dirty, setDirty] = useState(false);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [caps, setCaps] = useState<RunnerCapabilities | null>(null);
  const runGen = useRef(0);

  useEffect(() => {
    let mounted = true;
    fetchRunnerCapabilities().then((c) => {
      if (mounted) setCaps(c);
    });
    return () => {
      mounted = false;
      stopActiveExecution();
    };
  }, []);

  function openFile(id: string) {
    const node = vfs.get(id);
    if (!node || node.kind !== "file") return;
    setActiveId(node.id);
    setSource(vfs.read(node.id));
    setDirty(false);
    setLanguage(node.name.endsWith(".cpp") || node.name.endsWith(".h") ? "cpp17" : "python");
  }

  function saveFile() {
    if (!activeId) return;
    const node = vfs.get(activeId);
    if (!node) return;
    try {
      vfs.write(node.id, source, node.revision);
      bumpVfs();
      setDirty(false);
      notify("Saved", `${node.name} saved to /home/guest/Code`, "codelab");
    } catch (e) {
      setProgress((e as Error).message);
    }
  }

  function createFile() {
    if (!codeDir) return;
    const name = prompt("New file name (e.g. main.py or main.cpp):");
    if (!name) return;
    try {
      const created = vfs.create(codeDir.id, name, "file", "", "text/plain");
      bumpVfs();
      openFile(created.id);
    } catch (e) {
      setProgress((e as Error).message);
    }
  }

  async function handleRun() {
    const gen = ++runGen.current;
    const id = `run-${gen}`;
    setRunning(true);
    setProgress(language === "python" ? "Starting Python sandbox..." : "Submitting to C++ runner...");
    setResult(null);

    try {
      const res =
        language === "python"
          ? await runPythonInSandbox({ id, language, source, stdin }, setProgress)
          : await runCppRemote({ id, language, source, stdin });
      if (runGen.current !== gen) return;
      setResult(res);
      setProgress("");
    } catch (err) {
      if (runGen.current !== gen) return;
      setResult({
        id,
        status: "runtime_error",
        stdout: "",
        stderr: err instanceof Error ? err.message : "Validation error",
        exitCode: null,
        truncated: false,
      });
      setProgress("");
    } finally {
      if (runGen.current === gen) setRunning(false);
    }
  }

  function handleStop() {
    runGen.current++;
    stopActiveExecution();
    setRunning(false);
    setProgress("Execution cancelled.");
  }

  const cppAvailable = caps?.available ?? false;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: "10px", minHeight: "380px" }}>
      <aside style={{ borderRight: "1px solid var(--border)", paddingRight: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <strong style={{ fontSize: "12px", color: "var(--amber)" }}>/Code</strong>
          <button onClick={createFile} aria-label="New code file" style={{ padding: "2px 6px" }}>
            <FilePlus size={14} aria-hidden />
          </button>
        </div>
        {files.map((f) => (
          <button
            key={f.id}
            onClick={() => openFile(f.id)}
            style={{
              textAlign: "left",
              padding: "5px 6px",
              borderRadius: "4px",
              fontSize: "12px",
              background: activeId === f.id ? "var(--surface2)" : "transparent",
              color: activeId === f.id ? "var(--accent)" : "var(--text)",
              border: "none",
            }}
          >
            {f.name}
          </button>
        ))}
        <hr style={{ borderColor: "var(--border)", width: "100%" }} />
        <small style={{ color: "var(--muted)", fontSize: "11px" }}>Templates</small>
        {Object.entries(TEMPLATES).map(([label, tpl]) => (
          <button
            key={label}
            onClick={() => {
              setLanguage(tpl.lang);
              setSource(tpl.code);
              setStdin(tpl.stdin);
              setDirty(true);
            }}
            style={{ textAlign: "left", fontSize: "11px", padding: "4px 6px" }}
          >
            {label}
          </button>
        ))}
      </aside>

      <section style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <select
            aria-label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
          >
            <option value="python">Python (Browser Pyodide)</option>
            <option value="cpp17">C++17 {cppAvailable ? "(Runner ready)" : "(Runner offline)"}</option>
            <option value="cpp20">C++20 {cppAvailable ? "(Runner ready)" : "(Runner offline)"}</option>
          </select>

          <button onClick={saveFile} disabled={!activeId || !dirty} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Save size={14} aria-hidden /> Save{dirty ? " *" : ""}
          </button>

          {!running ? (
            <button onClick={handleRun} style={{ display: "flex", alignItems: "center", gap: "4px", borderColor: "var(--accent)" }}>
              <Play size={14} aria-hidden /> Run (Ctrl+Enter)
            </button>
          ) : (
            <button onClick={handleStop} style={{ display: "flex", alignItems: "center", gap: "4px", borderColor: "var(--error)" }}>
              <Square size={14} aria-hidden /> Stop
            </button>
          )}
        </div>

        {language !== "python" && (
          <p style={{ margin: 0, fontSize: "11px", color: cppAvailable ? "var(--amber)" : "var(--muted)" }}>
            {cppAvailable
              ? "Code and stdin are sent to configured runner; do not include private data."
              : caps?.reason ?? "C++ runner unavailable. Drafts can still be edited and saved locally."}
          </p>
        )}

        <textarea
          aria-label="Source code editor"
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setDirty(true);
          }}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              if (!running) handleRun();
            }
          }}
          rows={11}
          spellCheck={false}
          style={{
            fontFamily: "var(--mono)",
            fontSize: "13px",
            background: "var(--canvas)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            borderRadius: "4px",
            padding: "8px",
            resize: "vertical",
          }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "8px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label htmlFor="codelab-stdin" style={{ fontSize: "11px", color: "var(--muted)" }}>
              Stdin
            </label>
            <textarea
              id="codelab-stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={4}
              spellCheck={false}
              style={{ fontFamily: "var(--mono)", fontSize: "12px" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--muted)" }}>
              <span>
                Output {result ? `· ${result.status} (exit ${result.exitCode ?? "-"})` : ""}
                {result?.runMs !== undefined ? ` · ${result.runMs}ms` : ""}
              </span>
              {result?.runtimeVersion && <span>{result.runtimeVersion}</span>}
            </div>
            <pre
              aria-live="polite"
              style={{
                margin: 0,
                padding: "8px",
                minHeight: "80px",
                maxHeight: "150px",
                overflowY: "auto",
                background: "var(--canvas)",
                border: "1px solid var(--border)",
                borderRadius: "4px",
                fontFamily: "var(--mono)",
                fontSize: "12px",
                whiteSpace: "pre-wrap",
              }}
            >
              {progress
                ? progress
                : result
                  ? [
                      result.stdout,
                      result.stderr ? `--- stderr ---\n${result.stderr}` : "",
                      result.truncated ? "\n[Output truncated at 64 KiB]" : "",
                    ]
                      .filter(Boolean)
                      .join("\n") || "(no output)"
                  : "Ready."}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
