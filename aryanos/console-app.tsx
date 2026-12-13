import { useState, useRef, useEffect } from "react";
import { runCommand } from "./console";
import { openApp, useOS } from "./session";

export function ConsoleApp() {
  const vfs = useOS((s) => s.vfs);
  const bumpVfs = useOS((s) => s.bumpVfs);
  const settings = useOS((s) => s.settings);
  const dispatch = useOS((s) => s.dispatch);
  const windows = useOS((s) => s.desk.windows);

  const [cwd, setCwd] = useState("/home/guest");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [lines, setLines] = useState<string[]>([
    "AryanOS Virtual Console (simulated environment, not a host shell)",
    "Type 'help' for available commands.",
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = input.trim();
    const promptLine = `guest@aryanos:${cwd}$ ${input}`;
    if (!cmd) {
      setLines((prev) => [...prev, promptLine]);
      setInput("");
      return;
    }

    const nextHistory = [...history, cmd].slice(-100);
    setHistory(nextHistory);
    setHistIdx(-1);

    let cleared = false;
    const output = runCommand(cmd, {
      vfs,
      cwd,
      setCwd,
      openApp: (id, fileId) => {
        if (fileId) useOS.getState().openFileInNotes(fileId);
        else openApp(id);
      },
      closeApp: (id) => dispatch({ type: "close", id }),
      listWindows: () => windows,
      setTheme: (theme) => settings({ theme }),
      setWorkspace: (value) => dispatch({ type: "space", value }),
      history: nextHistory,
      clear: () => {
        cleared = true;
        setLines([]);
      },
    });
    bumpVfs();

    if (!cleared) {
      setLines((prev) =>
        output ? [...prev, promptLine, output].slice(-300) : [...prev, promptLine].slice(-300),
      );
    }
    setInput("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: "300px", fontFamily: "var(--mono)" }}>
      <div
        role="log"
        aria-live="polite"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px",
          background: "var(--canvas)",
          border: "1px solid var(--border)",
          borderRadius: "4px",
          whiteSpace: "pre-wrap",
          fontSize: "13px",
          lineHeight: 1.5,
        }}
      >
        {lines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", marginTop: "8px", alignItems: "center" }}>
        <label htmlFor="console-input" style={{ color: "var(--accent)", fontSize: "13px", whiteSpace: "nowrap" }}>
          guest@aryanos:{cwd}$
        </label>
        <input
          id="console-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && history.length > 0) {
              e.preventDefault();
              const next = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
              setHistIdx(next);
              setInput(history[next]);
            } else if (e.key === "ArrowDown" && histIdx !== -1) {
              e.preventDefault();
              const next = histIdx + 1;
              if (next >= history.length) {
                setHistIdx(-1);
                setInput("");
              } else {
                setHistIdx(next);
                setInput(history[next]);
              }
            }
          }}
          autoComplete="off"
          spellCheck={false}
          style={{ flex: 1, fontFamily: "inherit", fontSize: "13px" }}
        />
        <button type="submit">Run</button>
      </form>
    </div>
  );
}
