import { projects } from "../profile";

const SCHEMATICS: Record<string, { caption: string; svg: string }> = {
  pystl: {
    caption: "Contiguous C++ vector / flat hash table with zero-copy NumPy view",
    svg: "M10 30 H190 M10 60 H190 M40 30 V60 M80 30 V60 M120 30 V60 M160 30 V60",
  },
  freshgate: {
    caption: "Claim → Retrieval → Time-Decay Policy → Replay Watchtower",
    svg: "M20 45 H60 M80 45 H120 M140 45 H180 M40 20 L60 45 L40 70",
  },
  "fog-wearable": {
    caption: "ESP32 + MPU6050 3-axis accelerometer → 9 KB INT8 CNN → Hysteresis cue",
    svg: "M10 55 L40 50 L60 25 L80 65 L110 40 L140 42 L190 45",
  },
  raunak: {
    caption: "Festival showcase layout & registration architecture",
    svg: "M20 20 H180 V75 H20 Z M20 35 H180 M60 35 V75",
  },
  "local-vcs": {
    caption: "Content-addressed FNV-1a blobs + hash-linked commit DAG",
    svg: "M35 45 L85 45 M105 45 L155 45 M85 45 L115 20",
  },
  "neural-network": {
    caption: "784 input → 128 ReLU hidden → 10 softmax logits",
    svg: "M30 20 L100 45 L170 30 M30 45 L100 45 L170 60 M30 70 L100 45",
  },
};

export function GalleryApp() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>
        Original geometric schematics for Aryan’s six engineering projects. No personal portrait or external tracking assets.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "10px" }}>
        {projects.map((p) => {
          const item = SCHEMATICS[p.slug];
          return (
            <figure
              key={p.slug}
              style={{
                margin: 0,
                padding: "10px",
                background: "var(--canvas)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
              }}
            >
              <svg viewBox="0 0 200 90" width="100%" height="80" aria-hidden>
                <rect x="2" y="2" width="196" height="86" rx="4" fill="none" stroke="var(--border)" />
                <path d={item?.svg ?? "M20 45 H180"} stroke="var(--accent)" strokeWidth="2.5" fill="none" />
              </svg>
              <figcaption style={{ marginTop: "6px", fontSize: "12px" }}>
                <strong style={{ color: "var(--amber)" }}>{p.title}</strong>
                <div style={{ color: "var(--muted)", marginTop: "2px" }}>
                  {item?.caption ?? p.problem}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
