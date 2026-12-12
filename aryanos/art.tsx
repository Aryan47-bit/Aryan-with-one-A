import { useEffect, useRef } from "react";
export function Landscape({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c = ctx;
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        d = Math.min(devicePixelRatio, 1.5);
      canvas.width = w * d;
      canvas.height = h * d;
      c.scale(d, d);
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#091713");
      sky.addColorStop(0.53, "#193a2e");
      sky.addColorStop(0.8, "#445434");
      sky.addColorStop(1, "#10251f");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      const x = w * 0.814,
        y = h * 0.383,
        r = Math.min(w * 0.118, h * 0.19);
      const glow = c.createRadialGradient(x, y, 0, x, y, r * 2.8);
      glow.addColorStop(0, "#ffbb5970");
      glow.addColorStop(1, "#ffc47700");
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      for (let i = 1; i < 300; i++) {
        const a = ((((Math.sin(i * 71) * 43758.5453) % 1) + 1) % 1) * w,
          b = (((i * 137.508) % 101) / 142) * h;
        c.fillStyle = i % 12 ? "#cee4ae70" : "#fff4caaa";
        c.fillRect(a, b, 1.3, 1.3);
        if (i % 12 === 0) {
          c.fillRect(a - 3, b, 7, 1);
          c.fillRect(a, b - 3, 1, 7);
        }
      }
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.clip();
      const sun = c.createLinearGradient(x, y - r, x, y + r);
      sun.addColorStop(0, "#ffe49b");
      sun.addColorStop(1, "#ec8544");
      c.fillStyle = sun;
      for (let i = 0; i < 32; i++)
        c.fillRect(
          x - r,
          y - r + (2 * r * i) / 32,
          2 * r,
          ((2 * r) / 32) * (1 - Math.max(0, (i - 11) / 23)) + 0.45,
        );
      c.restore();
      const cols = 88;
      function point(i: number, j: number) {
        const z = j / 45,
          u = (i / cols - 0.5) * (1 + 0.72 * z) + 0.5;
        const ridge =
          0.18 * Math.exp(-(((u - 0.91 + 0.14 * z) * 9) ** 2)) +
          0.15 * Math.exp(-(((u - 0.16 - 0.24 * z) * 7) ** 2));
        const wave =
          Math.sin(u * 21 + z * 4) * 0.047 +
          Math.sin(u * 43 - z * 6) * 0.028 +
          Math.cos(u * 76 + z * 9) * 0.011;
        return [
          u * w,
          h * (0.641 + z * z * 0.55 - (ridge + wave) * (1 - z * 0.88)),
        ] as const;
      }
      for (let j = 0; j < 45; j++) {
        c.beginPath();
        for (let i = 0; i <= cols; i++) c.lineTo(...point(i, j));
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = j < 3 ? "#16352b" : "#0b211c";
        c.fill();
        c.beginPath();
        for (let i = 0; i <= cols; i++) c.lineTo(...point(i, j));
        for (let i = 0; i <= cols; i++) {
          c.moveTo(...point(i, j));
          c.lineTo(...point(i, j + 1));
        }
        c.strokeStyle = "rgba(122,213,154," + (0.58 - j * 0.008) + ")";
        c.lineWidth = 0.85;
        c.stroke();
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return (
    <canvas
      className={"terrain " + (motion ? "drift" : "")}
      aria-hidden
      ref={ref}
    />
  );
}
export function Computer() {
  return (
    <svg
      className="crt"
      viewBox="0 0 190 180"
      aria-hidden
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4" stroke="#9be8a6" opacity=".22" />
        </pattern>
      </defs>
      <path d="M16 158h155v8H16z" fill="#08150f" />
      <path fill="#736e51" d="M39 12h107v5h8v108h-8v7H39z" />
      <path fill="#ccca9e" d="M32 12h109v5h5v108h-5v7H32v-5h-5V17h5z" />
      <path fill="#f7edc0" d="M32 12h109v5H32v108h-5V17h5z" />
      <path fill="#868364" d="M39 25h95v74H39z" />
      <path fill="#0b1a14" d="M48 29h77v4h5v56h-5v5H48v-5h-5V33h5z" />
      <path fill="#16372a" d="M52 34h69v4h4v47h-4v4H52v-4h-4V38h4z" />
      <path
        fill="#afffb0"
        d="M64 48h7v19h-7zm7-7h14v7H71zm14 7h7v19h-7zm-14 7h14v6H71zm27-9h6v5h-6zm6 5h6v6h-6zm6 6h6v6h-6zm-6 6h6v6h-6zm-6 6h6v5h-6z"
      />
      <path fill="url(#lines)" d="M48 34h77v55H48z" />
      <path fill="#414532" d="M40 108h15v9H40zm47 2h45v5H87z" />
      <path fill="#e6a04e" d="M42 110h7v5h-7z" />
      <path fill="#7a7759" d="M25 134h127l17 17v8H10v-8z" />
      <path fill="#e6dbac" d="M25 131h127l17 20H10z" />
      {Array.from({ length: 3 }, (_, j) =>
        Array.from({ length: 13 }, (_, i) => (
          <rect
            key={i}
            x={30 + i * 9 - j * 2}
            y={134 + j * 5}
            width={7}
            height={3}
            fill={i === 12 ? "#be6b35" : "#555840"}
          />
        )),
      )}
      <path
        d="M150 109h10v5h8v18h-7v-18h-11"
        fill="none"
        stroke="#8b8866"
        strokeWidth="3"
      />
    </svg>
  );
}
