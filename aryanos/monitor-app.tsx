import { useEffect, useState } from "react";
import { useOS } from "./session";
import { registry } from "./wm";

const BOOT_TIME = Date.now();

export function MonitorApp() {
  const windows = useOS((s) => s.desk.windows);
  const dispatch = useOS((s) => s.dispatch);
  const vfs = useOS((s) => s.vfs);
  useOS((s) => s.vfsRev);
  const notifications = useOS((s) => s.notifications);

  const [uptimeSec, setUptimeSec] = useState(0);
  const [storageEst, setStorageEst] = useState<string>("Checking...");

  useEffect(() => {
    const id = setInterval(() => {
      setUptimeSec(Math.floor((Date.now() - BOOT_TIME) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage
        .estimate()
        .then((est) => {
          const usedKb = Math.round((est.usage ?? 0) / 1024);
          const quotaMb = Math.round((est.quota ?? 0) / (1024 * 1024));
          setStorageEst(`${usedKb} KiB used / ${quotaMb} MiB browser quota`);
        })
        .catch(() => setStorageEst("Unavailable"));
    } else {
      setStorageEst("Unavailable");
    }
  }, [windows.length]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <p style={{ margin: 0, fontSize: "12px", color: "var(--amber)" }}>
        Browser application metrics only — not host OS CPU or RAM telemetry.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px", fontSize: "12px" }}>
        <div style={{ padding: "8px", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: "4px" }}>
          <div style={{ color: "var(--muted)" }}>Session Uptime</div>
          <strong>{uptimeSec}s</strong>
        </div>
        <div style={{ padding: "8px", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: "4px" }}>
          <div style={{ color: "var(--muted)" }}>VFS Writable Usage</div>
          <strong>{vfs.totalWritableBytes()} B</strong>
        </div>
        <div style={{ padding: "8px", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: "4px" }}>
          <div style={{ color: "var(--muted)" }}>Browser Storage</div>
          <strong>{storageEst}</strong>
        </div>
        <div style={{ padding: "8px", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: "4px" }}>
          <div style={{ color: "var(--muted)" }}>Notifications</div>
          <strong>{notifications.length}</strong>
        </div>
      </div>

      <div>
        <h3 style={{ margin: "0 0 6px", fontSize: "14px" }}>Open App Windows ({windows.length})</h3>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
              <th>App</th>
              <th>Workspace</th>
              <th>State</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {windows.map((w) => (
              <tr key={w.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td>{registry[w.id].title}</td>
                <td>#{w.space + 1}</td>
                <td>{w.min ? "minimized" : w.mode}</td>
                <td>
                  <button
                    onClick={() => dispatch({ type: "close", id: w.id })}
                    style={{ fontSize: "11px", padding: "2px 6px" }}
                  >
                    End task
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
