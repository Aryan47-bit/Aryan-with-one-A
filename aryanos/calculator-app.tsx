import { useState } from "react";
import { safeCalc } from "./console";

export function CalculatorApp() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [error, setError] = useState("");
  const [deg, setDeg] = useState(true);
  const [history, setHistory] = useState<Array<{ expr: string; out: string }>>([]);

  function evaluate(input = expr) {
    const clean = input.trim();
    if (!clean) return;
    try {
      setError("");
      const val = safeCalc(clean);
      const formatted = Number.isInteger(val) ? String(val) : Number(val.toFixed(8)).toString();
      setResult(formatted);
      setHistory((prev) => [{ expr: clean, out: formatted }, ...prev].slice(0, 12));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function applyTrig(fn: "sin" | "cos" | "tan" | "sqrt") {
    const num = Number(result);
    if (!Number.isFinite(num)) return;
    const rad = deg ? (num * Math.PI) / 180 : num;
    let val: number;
    if (fn === "sqrt") {
      if (num < 0) {
        setError("Square root of negative number.");
        return;
      }
      val = Math.sqrt(num);
    } else if (fn === "sin") val = Math.sin(rad);
    else if (fn === "cos") val = Math.cos(rad);
    else val = Math.tan(rad);
    const formatted = Number(val.toFixed(8)).toString();
    setError("");
    setResult(formatted);
    setHistory((prev) => [{ expr: `${fn}(${num}${deg && fn !== "sqrt" ? "°" : ""})`, out: formatted }, ...prev].slice(0, 12));
  }

  const intVal = Number.isSafeInteger(Number(result)) ? Number(result) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ padding: "10px", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: "4px" }}>
        <input
          aria-label="Expression"
          value={expr}
          placeholder="e.g. (12 + 8) * 3 / 4"
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") evaluate();
          }}
          style={{ width: "100%", fontFamily: "var(--mono)", marginBottom: "6px" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <strong style={{ fontSize: "22px", color: "var(--accent)", fontFamily: "var(--mono)" }}>
            {result}
          </strong>
          {intVal !== null && Math.abs(intVal) <= 0xffffffff && (
            <small style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>
              HEX: 0x{(intVal >>> 0).toString(16).toUpperCase()} · BIN: {(intVal >>> 0).toString(2)}
            </small>
          )}
        </div>
        {error && <p role="alert" style={{ color: "var(--error)", margin: "4px 0 0", fontSize: "12px" }}>{error}</p>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
        {["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "(", "+"].map((k) => (
          <button key={k} onClick={() => setExpr((e) => e + k)}>
            {k}
          </button>
        ))}
        <button onClick={() => setExpr((e) => e + ")")}>)</button>
        <button onClick={() => setExpr((e) => e.slice(0, -1))}>⌫</button>
        <button onClick={() => { setExpr(""); setResult("0"); setError(""); }}>C</button>
        <button onClick={() => evaluate()} style={{ borderColor: "var(--accent)" }}>=</button>
      </div>

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={() => setDeg((d) => !d)}>{deg ? "DEG" : "RAD"}</button>
        <button onClick={() => applyTrig("sin")}>sin</button>
        <button onClick={() => applyTrig("cos")}>cos</button>
        <button onClick={() => applyTrig("tan")}>tan</button>
        <button onClick={() => applyTrig("sqrt")}>√</button>
      </div>

      {history.length > 0 && (
        <div style={{ fontSize: "12px", color: "var(--muted)", borderTop: "1px solid var(--border)", paddingTop: "6px" }}>
          {history.map((h, i) => (
            <div key={i}>
              {h.expr} = <strong style={{ color: "var(--text)" }}>{h.out}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
