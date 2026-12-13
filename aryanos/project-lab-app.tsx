import { useMemo, useRef, useState } from "react";
import { projects } from "../profile";
import {
  createDeterministicDemoWeights,
  forward784,
  initialToyNet,
  trainToyStep,
} from "./labs/neural-network";
import {
  flatHashProbeTrace,
  PYSTL_BENCHMARKS,
  runJsTypedArrayMicrobench,
} from "./labs/pystl";
import { evaluateClaim, SYNTHETIC_CASES } from "./labs/freshgate";
import { evaluateFogAlerts, generateSyntheticFogTrace } from "./labs/fog";
import {
  checkoutCommit,
  commitStaged,
  editWorkingFile,
  initialToyVcs,
  redoWorking,
  stageAll,
  undoWorking,
} from "./labs/vcs";
import {
  traceBinarySearch,
  traceBubbleSort,
  traceInsertionSort,
} from "./labs/algorithms";

type LabId = "neural-network" | "pystl" | "freshgate" | "fog" | "vcs" | "raunak" | "algorithms";
type Tab = "experiment" | "how" | "source";

const LABS: Array<{ id: LabId; title: string; badge: string; slug: string }> = [
  { id: "neural-network", title: "Neural Network", badge: "Toy forward pass + Backprop sandbox", slug: "neural-network" },
  { id: "pystl", title: "pystl", badge: "Documented benchmark + JS micro-demo", slug: "pystl" },
  { id: "freshgate", title: "FreshGate", badge: "Illustrative simulation", slug: "freshgate" },
  { id: "fog", title: "FoG Wearable", badge: "Illustrative simulation (not clinical)", slug: "fog-wearable" },
  { id: "vcs", title: "Local VCS", badge: "Offline example", slug: "local-vcs" },
  { id: "raunak", title: "Raunak ’26", badge: "Case study", slug: "raunak" },
  { id: "algorithms", title: "Algorithms", badge: "Signature polish · DSA visualizer", slug: "pystl" },
];

function NeuralNetworkView() {
  const weights = useMemo(() => createDeterministicDemoWeights(42), []);
  const [pixels, setPixels] = useState<Float32Array>(() => new Float32Array(784));
  const [toyNet, setToyNet] = useState(() => initialToyNet());
  const drawing = useRef(false);

  const output = useMemo(() => forward784(pixels, weights), [pixels, weights]);

  function paint(clientX: number, clientY: number, rect: DOMRect) {
    const col = Math.floor(((clientX - rect.left) / rect.width) * 28);
    const row = Math.floor(((clientY - rect.top) / rect.height) * 28);
    if (col < 0 || col >= 28 || row < 0 || row >= 28) return;
    setPixels((prev) => {
      const next = new Float32Array(prev);
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const r = row + dr;
          const c = col + dc;
          if (r >= 0 && r < 28 && c >= 0 && c < 28) {
            next[r * 28 + c] = Math.min(1, next[r * 28 + c] + (dr === 0 && dc === 0 ? 1 : 0.45));
          }
        }
      }
      return next;
    });
  }

  function loadPreset(digit: 0 | 1 | 7) {
    const next = new Float32Array(784);
    for (let r = 4; r < 24; r++) {
      for (let c = 6; c < 22; c++) {
        if (digit === 1 && Math.abs(c - 14) <= 1) next[r * 28 + c] = 1;
        if (digit === 0 && (r === 4 || r === 23 || c === 6 || c === 21)) next[r * 28 + c] = 1;
        if (digit === 7 && (r === 4 || Math.abs(c - (22 - Math.floor((r - 4) * 0.6))) <= 1)) {
          next[r * 28 + c] = 1;
        }
      }
    }
    setPixels(next);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <p style={{ margin: 0, fontSize: "12px", color: "var(--amber)" }}>
        784→128→10 forward pass uses deterministic demo weights (trained MNIST weights not bundled). Use the Backprop Sandbox below to observe live gradient descent.
      </p>
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <div
            role="img"
            aria-label="28 by 28 digit drawing grid"
            onPointerDown={(e) => {
              drawing.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              paint(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerMove={(e) => {
              if (drawing.current) paint(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerUp={() => { drawing.current = false; }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(28, 6px)",
              background: "var(--canvas)",
              border: "1px solid var(--border)",
              touchAction: "none",
              cursor: "crosshair",
            }}
          >
            {Array.from(pixels, (v, i) => (
              <div
                key={i}
                style={{
                  width: "6px",
                  height: "6px",
                  background: v > 0.1 ? `rgba(155, 232, 166, ${v})` : "transparent",
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", gap: "4px", marginTop: "6px" }}>
            <button onClick={() => setPixels(new Float32Array(784))}>Clear</button>
            <button onClick={() => loadPreset(0)}>Preset 0</button>
            <button onClick={() => loadPreset(1)}>Preset 1</button>
            <button onClick={() => loadPreset(7)}>Preset 7</button>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: "180px" }}>
          <strong style={{ fontSize: "13px" }}>Demo output class: {output.prediction}</strong>
          <div style={{ display: "flex", flexDirection: "column", gap: "3px", marginTop: "6px" }}>
            {Array.from(output.probs, (p, d) => (
              <div key={d} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px" }}>
                <span style={{ width: "14px" }}>{d}</span>
                <div style={{ flex: 1, height: "8px", background: "var(--canvas)", border: "1px solid var(--border)" }}>
                  <div style={{ width: `${(p * 100).toFixed(1)}%`, height: "100%", background: "var(--accent)" }} />
                </div>
                <span style={{ width: "38px", textAlign: "right" }}>{(p * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "10px" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <strong style={{ fontSize: "13px" }}>Backprop Sandbox (2→4→2 XOR)</strong>
          <button onClick={() => setToyNet((n) => trainToyStep(n, 0.3))}>Step</button>
          <button onClick={() => setToyNet((n) => { let cur = n; for (let i = 0; i < 10; i++) cur = trainToyStep(cur, 0.3); return cur; })}>
            +10 Steps
          </button>
          <button onClick={() => setToyNet(initialToyNet())}>Reset</button>
          <span style={{ fontSize: "12px", color: "var(--muted)" }}>
            Step {toyNet.step} · Loss: {toyNet.lossHistory[toyNet.lossHistory.length - 1] ?? "-"}
          </span>
        </div>
      </div>
    </div>
  );
}

function PystlView() {
  const [keysInput, setKeysInput] = useState("10, 21, 32, 15, 26");
  const [bench, setBench] = useState<{ typedMs: number; boxedMs: number; checksum: number } | null>(null);
  const parsedKeys = keysInput
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, 8);
  const trace = flatHashProbeTrace(parsedKeys, 11);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
            <th>Workload (Published)</th>
            <th>Python</th>
            <th>pystl</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {PYSTL_BENCHMARKS.map((row) => (
            <tr key={row.workload} style={{ borderBottom: "1px solid var(--border)" }}>
              <td>{row.workload}</td>
              <td>{row.pythonBaseline}</td>
              <td style={{ color: "var(--accent)" }}>{row.pystl}</td>
              <td style={{ color: "var(--muted)" }}>{row.interpretation}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <label style={{ fontSize: "12px" }}>
          Flat hash linear-probe keys (capacity 11):{" "}
          <input value={keysInput} onChange={(e) => setKeysInput(e.target.value)} />
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px", marginTop: "6px", fontSize: "12px", fontFamily: "var(--mono)" }}>
          {trace.map((t, i) => (
            <div key={i}>
              key {t.key} → ideal[{t.idealSlot}] → probes [{t.probes.join(" → ")}] → slot {t.finalSlot}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={() => setBench(runJsTypedArrayMicrobench(100000))}>
          Run Browser JS Micro-Demo (100k Int32Array vs Boxed)
        </button>
        {bench && (
          <span style={{ fontSize: "12px", color: "var(--accent)" }}>
            Measured in this browser: Int32Array {bench.typedMs} ms vs Boxed objects {bench.boxedMs} ms
          </span>
        )}
      </div>
    </div>
  );
}

function FreshGateView() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [maxAgeDays, setMaxAgeDays] = useState(30);
  const [minConfidence, setMinConfidence] = useState(0.7);
  const current = SYNTHETIC_CASES[caseIdx];
  const res = evaluateClaim(current, { maxAgeDays, minConfidence });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {SYNTHETIC_CASES.map((c, i) => (
          <button
            key={c.id}
            aria-pressed={caseIdx === i}
            onClick={() => setCaseIdx(i)}
          >
            {c.title}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", fontSize: "12px" }}>
        <label>
          Max age: {maxAgeDays} days
          <input
            type="range"
            min={1}
            max={180}
            value={maxAgeDays}
            onChange={(e) => setMaxAgeDays(Number(e.target.value))}
          />
        </label>
        <label>
          Min confidence: {minConfidence.toFixed(2)}
          <input
            type="range"
            min={0.5}
            max={0.99}
            step={0.05}
            value={minConfidence}
            onChange={(e) => setMinConfidence(Number(e.target.value))}
          />
        </label>
      </div>
      <div style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--canvas)" }}>
        <strong>Verdict: {res.verdict}</strong>
        <pre style={{ margin: "6px 0 0", fontSize: "12px", whiteSpace: "pre-wrap" }}>
          {res.trace.join("\n")}
        </pre>
      </div>
    </div>
  );
}

function FogView() {
  const samples = useMemo(() => generateSyntheticFogTrace(), []);
  const [threshold, setThreshold] = useState(0.65);
  const [smooth, setSmooth] = useState(true);
  const { rawAlerts, filteredAlerts } = evaluateFogAlerts(samples, threshold, smooth);
  const rawCount = rawAlerts.filter(Boolean).length;
  const filtCount = filteredAlerts.filter(Boolean).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <p style={{ margin: 0, fontSize: "12px", color: "var(--amber)" }}>
        Illustrative synthetic trace only — not a clinical or diagnostic tool. Reported prototype: 1,669-param 9 KB INT8 CNN on ESP32 (~70% recall, &lt;30 false alarms/hr on evaluation data).
      </p>
      <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", fontSize: "12px" }}>
        <label>
          Threshold: {threshold.toFixed(2)}
          <input
            type="range"
            min={0.3}
            max={0.9}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
        <label>
          <input type="checkbox" checked={smooth} onChange={(e) => setSmooth(e.target.checked)} />
          Smoothing &amp; hysteresis
        </label>
        <span>Raw alerts: {rawCount} · Filtered: {filtCount}</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "80px", padding: "6px", background: "var(--canvas)", border: "1px solid var(--border)" }}>
        {samples.map((s, i) => (
          <div
            key={i}
            title={`t=${s.t}s score=${s.rawScore}`}
            style={{
              flex: 1,
              height: `${Math.round(s.rawScore * 100)}%`,
              background: filteredAlerts[i]
                ? "var(--error)"
                : rawAlerts[i]
                  ? "var(--amber)"
                  : "var(--accent)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function VcsView() {
  const [vcs, setVcs] = useState(() => initialToyVcs());
  const [msg, setMsg] = useState("Update main.c");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        <button onClick={() => setVcs((s) => undoWorking(s))} disabled={!vcs.undoStack.length}>
          Undo
        </button>
        <button onClick={() => setVcs((s) => redoWorking(s))} disabled={!vcs.redoStack.length}>
          Redo
        </button>
        <button onClick={() => setVcs((s) => stageAll(s))}>Stage All</button>
        <input
          aria-label="Commit message"
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
        />
        <button onClick={() => setVcs((s) => commitStaged(stageAll(s), msg))}>Commit</button>
        <button onClick={() => setVcs(initialToyVcs())}>Reset Demo</button>
      </div>
      <textarea
        aria-label="main.c working copy"
        rows={5}
        value={vcs.working["main.c"] ?? ""}
        onChange={(e) => setVcs((s) => editWorkingFile(s, "main.c", e.target.value))}
        style={{ fontFamily: "var(--mono)", fontSize: "12px" }}
      />
      <div style={{ fontSize: "12px" }}>
        <strong>Blobs stored: {Object.keys(vcs.blobs).length}</strong> ·{" "}
        <strong>Commits: {vcs.commits.length}</strong>
        <ul style={{ margin: "6px 0 0", paddingLeft: "18px" }}>
          {vcs.commits.map((c) => (
            <li key={c.id} style={{ marginBottom: "4px" }}>
              <code>{c.id}</code> — {c.message}{" "}
              {c.id === vcs.headCommitId ? (
                <strong style={{ color: "var(--accent)" }}>(HEAD)</strong>
              ) : (
                <button onClick={() => setVcs((s) => checkoutCommit(s, c.id))} style={{ fontSize: "11px" }}>
                  Checkout
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function RaunakView() {
  const [mobileFrame, setMobileFrame] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <button onClick={() => setMobileFrame(false)} aria-pressed={!mobileFrame}>
          Desktop frame
        </button>
        <button onClick={() => setMobileFrame(true)} aria-pressed={mobileFrame}>
          Mobile frame
        </button>
        <a href="https://raunakmsit.vercel.app/" target="_blank" rel="noopener noreferrer">
          Visit raunakmsit.vercel.app ↗
        </a>
      </div>
      <div
        style={{
          width: mobileFrame ? "240px" : "100%",
          padding: "16px",
          border: "1px solid var(--border)",
          borderRadius: "6px",
          background: "var(--canvas)",
        }}
      >
        <strong style={{ color: "var(--amber)" }}>Illustrative Layout Wireframe — Raunak ’26</strong>
        <p style={{ fontSize: "12px", margin: "6px 0" }}>
          Octave MSIT Diwali festival &amp; charity fundraiser site: hero showcase, event schedule, and registration flow.
        </p>
      </div>
    </div>
  );
}

function AlgorithmsView() {
  const [algo, setAlgo] = useState<"bubble" | "insertion" | "binary">("bubble");
  const [stepIdx, setStepIdx] = useState(0);
  const steps = useMemo(() => {
    if (algo === "bubble") return traceBubbleSort([28, 12, 44, 7, 35, 19]);
    if (algo === "insertion") return traceInsertionSort([28, 12, 44, 7, 35, 19]);
    return traceBinarySearch([7, 12, 19, 28, 35, 44], 35);
  }, [algo]);
  const cur = steps[Math.min(stepIdx, steps.length - 1)];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        <button onClick={() => { setAlgo("bubble"); setStepIdx(0); }} aria-pressed={algo === "bubble"}>Bubble Sort</button>
        <button onClick={() => { setAlgo("insertion"); setStepIdx(0); }} aria-pressed={algo === "insertion"}>Insertion Sort</button>
        <button onClick={() => { setAlgo("binary"); setStepIdx(0); }} aria-pressed={algo === "binary"}>Binary Search (35)</button>
        <button onClick={() => setStepIdx((i) => Math.max(0, i - 1))} disabled={stepIdx === 0}>Prev</button>
        <button onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))} disabled={stepIdx >= steps.length - 1}>Next</button>
        <button onClick={() => setStepIdx(0)}>Reset</button>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "90px", padding: "8px", background: "var(--canvas)", border: "1px solid var(--border)" }}>
        {cur.array.map((val, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: `${Math.round((val / 50) * 100)}%`,
              background: cur.sorted?.includes(i)
                ? "var(--accent)"
                : cur.active.includes(i)
                  ? "var(--amber)"
                  : "var(--surface2)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              fontSize: "11px",
              paddingBottom: "2px",
            }}
          >
            {val}
          </div>
        ))}
      </div>
      <div style={{ fontSize: "12px" }}>
        <strong>Step {stepIdx + 1}/{steps.length}:</strong> {cur.message} (Comparisons: {cur.comparisons}, Swaps: {cur.swaps})
      </div>
    </div>
  );
}

export function ProjectLabApp() {
  const [labId, setLabId] = useState<LabId>("neural-network");
  const [tab, setTab] = useState<Tab>("experiment");
  const meta = LABS.find((l) => l.id === labId)!;
  const project = projects.find((p) => p.slug === meta.slug)!;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "155px 1fr", gap: "12px", minHeight: "380px" }}>
      <aside style={{ borderRight: "1px solid var(--border)", paddingRight: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
        {LABS.map((l) => (
          <button
            key={l.id}
            onClick={() => {
              setLabId(l.id);
              setTab("experiment");
            }}
            style={{
              textAlign: "left",
              padding: "6px 8px",
              borderRadius: "4px",
              border: "none",
              background: labId === l.id ? "var(--surface2)" : "transparent",
              color: labId === l.id ? "var(--accent)" : "var(--text)",
            }}
          >
            {l.title}
          </button>
        ))}
      </aside>

      <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <div>
            <h2 style={{ margin: 0 }}>{project.title}</h2>
            <small style={{ color: "var(--amber)" }}>{meta.badge}</small>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button aria-pressed={tab === "experiment"} onClick={() => setTab("experiment")}>
              Experiment
            </button>
            <button aria-pressed={tab === "how"} onClick={() => setTab("how")}>
              How it works
            </button>
            <button aria-pressed={tab === "source"} onClick={() => setTab("source")}>
              Source
            </button>
          </div>
        </div>

        {tab === "experiment" && (
          <>
            {labId === "neural-network" && <NeuralNetworkView />}
            {labId === "pystl" && <PystlView />}
            {labId === "freshgate" && <FreshGateView />}
            {labId === "fog" && <FogView />}
            {labId === "vcs" && <VcsView />}
            {labId === "raunak" && <RaunakView />}
            {labId === "algorithms" && <AlgorithmsView />}
          </>
        )}

        {tab === "how" && (
          <div>
            <p><strong>Problem:</strong> {project.problem}</p>
            <p><strong>Approach:</strong> {project.body}</p>
            <p><strong>Discussion &amp; Limits:</strong> {project.discussion}</p>
          </div>
        )}

        {tab === "source" && (
          <div>
            <p><strong>Role:</strong> {project.role}</p>
            <p><strong>Stack:</strong> {project.stack.replace("C++20", "C++")}</p>
            <p><strong>Evidence:</strong> {project.evidence}</p>
            {project.source && (
              <a
                href={`https://github.com/${project.source}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/{project.source} ↗
              </a>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
