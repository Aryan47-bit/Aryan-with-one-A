import { useEffect, useRef } from "react";
export function Landscape({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c = ctx;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function draw(phase=0) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        d = Math.min(devicePixelRatio, 1.5);
      canvas.width = w * d;
      canvas.height = h * d;
      c.scale(d, d);
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#040710");
      sky.addColorStop(0.53, "#0b1936");
      sky.addColorStop(0.8, "#182d52");
      sky.addColorStop(1, "#070c18");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      const x = w * (0.814 + 0.018 * Math.sin(phase * 0.3)),
        y = h * 0.383,
        r = Math.min(w * 0.118, h * 0.19);
      const glow = c.createRadialGradient(x, y, 0, x, y, r * 2.8);
      glow.addColorStop(0, "#ff8a3d75");
      glow.addColorStop(1, "#ff8a3d00");
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      for (let i = 1; i < 300; i++) {
        const a = ((((Math.sin(i * 71) * 43758.5453) % 1) + 1) % 1) * w,
          b = (((i * 137.508) % 101) / 142) * h;
        c.globalAlpha = 0.7 + 0.3 * Math.cos(phase + i);
        c.fillStyle = i % 12 ? "#94c6ff70" : "#ffd2a8aa";
        c.fillRect(a, b, 1.3, 1.3);
        if (i % 12 === 0) {
          c.fillRect(a - 3, b, 7, 1);
          c.fillRect(a, b - 3, 1, 7);
        }
      }
      c.globalAlpha = 1;
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.clip();
      const sun = c.createLinearGradient(x, y - r, x, y + r);
      sun.addColorStop(0, "#ffc285");
      sun.addColorStop(1, "#eb621a");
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
          Math.sin(u * 21 + z * 4 + phase * .25) * 0.047 +
          Math.sin(u * 43 - z * 6 - phase * .3) * 0.028 +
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
        c.fillStyle = j < 3 ? "#0e1d38" : "#060c18";
        c.fill();
        c.beginPath();
        for (let i = 0; i <= cols; i++) c.lineTo(...point(i, j));
        for (let i = 0; i <= cols; i++) {
          c.moveTo(...point(i, j));
          c.lineTo(...point(i, j + 1));
        }
        c.strokeStyle = "rgba(88,180,255," + (0.58 - j * 0.008) + ")";
        c.lineWidth = 0.85;
        c.stroke();
      }
    }
    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);
    const timer = motion ? window.setInterval(() => {
      if (!document.hidden && !reduced.matches) draw(performance.now() / 1000);
    }, 80) : undefined;
    return () => {observer.disconnect(); window.clearInterval(timer)};
  }, [motion]);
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
          <path d="M0 0H4" stroke="#58b4ff" opacity=".22" />
        </pattern>
      </defs>
      <path d="M16 158h155v8H16z" fill="#050811" />
      <path fill="#1b263b" d="M39 12h107v5h8v108h-8v7H39z" />
      <path fill="#2d3f61" d="M32 12h109v5h5v108h-5v7H32v-5h-5V17h5z" />
      <path fill="#3e5580" d="M32 12h109v5H32v108h-5V17h5z" />
      <path fill="#172236" d="M39 25h95v74H39z" />
      <path fill="#070c17" d="M48 29h77v4h5v56h-5v5H48v-5h-5V33h5z" />
      <path fill="#0d1a33" d="M52 34h69v4h4v47h-4v4H52v-4h-4V38h4z" />
      <path
        fill="#6ec2ff"
        d="M64 48h7v19h-7zm7-7h14v7H71zm14 7h7v19h-7zm-14 7h14v6H71zm27-9h6v5h-6zm6 5h6v6h-6zm6 6h6v6h-6zm-6 6h6v6h-6zm-6 6h6v5h-6z"
      />
      <path fill="url(#lines)" d="M48 34h77v55H48z" />
      <path fill="#121a2b" d="M40 108h15v9H40zm47 2h45v5H87z" />
      <path fill="#ff8a3d" d="M42 110h7v5h-7z" />
      <path fill="#1b263b" d="M25 134h127l17 17v8H10v-8z" />
      <path fill="#2e4163" d="M25 131h127l17 20H10z" />
      {Array.from({ length: 3 }, (_, j) =>
        Array.from({ length: 13 }, (_, i) => (
          <rect
            key={i}
            x={30 + i * 9 - j * 2}
            y={134 + j * 5}
            width={7}
            height={3}
            fill={i === 12 ? "#ff8a3d" : "#151e30"}
          />
        )),
      )}
      <path
        d="M150 109h10v5h8v18h-7v-18h-11"
        fill="none"
        stroke="#4a638f"
        strokeWidth="3"
      />
    </svg>
  );
}
