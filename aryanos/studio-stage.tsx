import { useEffect, useRef } from "react";
import * as T from "three";
import { models } from "../models";

export type InstrumentIndex = 0 | 1 | 2 | 3 | 4;

const ARIA_LABELS: Record<InstrumentIndex, string> = {
  0: "Playable 3D guitar",
  1: "Playable 3D piano",
  2: "Playable 3D drum kit",
  3: "Playable 3D concert flute",
  4: "Playable 3D harmonica",
};

export default function Stage({
  instrument,
  closeup,
  center,
  strum,
  fluteFingering,
  fluteClosed,
  inspect,
  play,
  release,
  panic,
  onToggleFluteKey,
}: {
  instrument: InstrumentIndex;
  closeup: boolean;
  center: number;
  strum: boolean;
  fluteFingering: boolean;
  fluteClosed: number[];
  inspect: boolean;
  play: (id: string, n: number) => void;
  release: (id: string) => void;
  panic: () => void;
  onToggleFluteKey: (keyIndex: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const handlers = useRef({ play, release, panic, onToggleFluteKey });
  handlers.current = { play, release, panic, onToggleFluteKey };
  const closedRef = useRef(fluteClosed);
  closedRef.current = fluteClosed;

  useEffect(() => {
    const canvas = ref.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    const { banks, targets } = models();
    const bank = banks[instrument];
    const scene = new T.Scene();
    const group = new T.Group();
    group.add(...bank);
    scene.add(group, new T.HemisphereLight(0xfff6dd, 0x516057, 2.3));
    const light = new T.DirectionalLight(0xffdeb3, 2);
    light.position.set(3, 4, 5);
    scene.add(light);

    const extraGeos: T.BufferGeometry[] = [];
    let source: T.Mesh[] = [];
    if (instrument === 0) {
      source = targets;
    } else if (instrument === 1) {
      source = bank.filter((m) => m.userData.id >= 21);
    } else if (instrument === 2) {
      source = bank.filter((m) => m.userData.id >= 0 && m.userData.id <= 11);
    } else if (instrument === 3) {
      if (fluteFingering) {
        source = bank.filter((m) => m.userData.id >= 100 && m.userData.id <= 112);
      } else {
        // 37 direct-note hit strips along the flute body (MIDI 60..96)
        const geo = new T.BoxGeometry(0.22, 1.35, 0.7);
        extraGeos.push(geo);
        const railMat = new T.MeshStandardMaterial({ visible: false });
        for (let i = 0; i < 37; i++) {
          const m = new T.Mesh(geo, railMat);
          m.position.set(-4.2 + i * 0.233, 0, 0.35);
          m.userData.id = 60 + i;
          source.push(m);
        }
      }
    } else {
      source = bank.filter((m) => m.userData.id >= 0 && m.userData.id < 20);
    }

    const hits = source.map((mesh) => {
      const proxy = mesh.clone();
      proxy.visible = false;
      group.add(proxy);
      return proxy;
    });

    if (closeup && instrument === 0) group.rotation.z = Math.PI / 2;
    const camera = new T.OrthographicCamera();
    const ray = new T.Raycaster();
    camera.position.z = 20;
    camera.near = 0.1;
    camera.far = 50;

    const held = new Map<number, { x: number; y: number; n: number }>();
    const frets = Array<number>(6).fill(0);
    const original = bank.map((m) => m.material);
    const accent = new T.MeshStandardMaterial({ color: 0x58b4ff });

    function draw() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(w, h, false);

      const dims: Record<InstrumentIndex, [number, number]> = {
        0: closeup ? [1.25, 7.6] : [10.6, 4.0],
        1: closeup ? [2.7, 2.45] : [7.4, 9.5],
        2: closeup ? [5.0, 6.0] : [6.2, 8.2],
        3: closeup ? [2.2, 7.0] : [2.6, 10.0],
        4: closeup ? [2.2, 6.8] : [2.8, 9.2],
      };
      const [hSpan, wSpan] = dims[instrument];
      const half = Math.max(hSpan / 2, (wSpan * h) / w / 2);
      camera.top = half;
      camera.bottom = -half;
      camera.left = (-half * w) / h;
      camera.right = (half * w) / h;
      camera.position.x =
        instrument === 1 && closeup
          ? (source.find((m) => m.userData.id === center)?.position.x ?? 0)
          : 0;
      camera.position.y = instrument === 1 && closeup ? -1.65 : 0;
      camera.updateProjectionMatrix();

      bank.forEach((m, index) => {
        const id = m.userData.id;
        let activeMesh = false;
        if (instrument === 3 && fluteFingering && id >= 100) {
          activeMesh = closedRef.current.includes(id - 100);
        } else if (id >= 0) {
          activeMesh = [...held.values()].some((p) => {
            if (p.n < 0) return false;
            if (instrument === 0) return Math.floor(p.n / 23) === id / 23;
            return p.n === id;
          });
        }
        m.material = activeMesh ? accent : original[index];
      });
      renderer.render(scene, camera);
    }

    function move(e: PointerEvent) {
      const prev = held.get(e.pointerId);
      if (!prev) return;
      if (inspect) {
        group.rotation.y += (e.clientX - prev.x) * 0.008;
        group.rotation.x += (e.clientY - prev.y) * 0.008;
        held.set(e.pointerId, { x: e.clientX, y: e.clientY, n: -1 });
        draw();
        return;
      }

      const r = canvas.getBoundingClientRect();
      const id = "pointer-" + e.pointerId;
      const step = Math.min(
        220,
        Math.max(1, Math.ceil(Math.hypot(prev.x - e.clientX, prev.y - e.clientY) / 1.5)),
      );
      let n = prev.n;
      for (let i = 1; i <= step; i++) {
        const x = prev.x + ((e.clientX - prev.x) * i) / step;
        const y = prev.y + ((e.clientY - prev.y) * i) / step;
        ray.setFromCamera(
          new T.Vector2(
            ((x - r.left) / r.width) * 2 - 1,
            1 - ((y - r.top) / r.height) * 2,
          ),
          camera,
        );
        const hit =
          x >= r.left && x < r.right && y >= r.top && y < r.bottom
            ? (ray.intersectObjects(hits, false)[0]?.object.userData.id ?? -1)
            : -1;
        const next =
          instrument === 0 && hit >= 200
            ? (hit - 200) * 23 + (strum ? frets[hit - 200] : 0)
            : hit;
        if (next !== n) {
          handlers.current.release(id);
          n = next;
          if (n >= 0) {
            if (instrument === 0 && strum && hit < 200) {
              frets[Math.floor(hit / 23)] = hit % 23;
            } else if (instrument === 3 && fluteFingering) {
              if (i === 1 && prev.n === -1 && n >= 100) {
                handlers.current.onToggleFluteKey(n - 100);
              }
            } else {
              handlers.current.play(id, n);
            }
          }
        }
      }
      held.set(e.pointerId, { x: e.clientX, y: e.clientY, n });
      draw();
    }

    const end = (e: PointerEvent) => {
      held.delete(e.pointerId);
      handlers.current.release("pointer-" + e.pointerId);
      draw();
    };
    const clear = () => {
      for (const id of held.keys()) handlers.current.release("pointer-" + id);
      held.clear();
    };
    const blur = () => {
      clear();
      draw();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      clear();
      handlers.current.panic();
      canvas.hidden = true;
    };
    const restore = () => {
      canvas.hidden = false;
      draw();
    };

    canvas.onpointerdown = (e) => {
      if (e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      held.set(e.pointerId, { x: e.clientX, y: e.clientY, n: -1 });
      move(e);
    };
    canvas.onpointermove = move;
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = end;
    window.addEventListener("blur", blur);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();

    return () => {
      clear();
      observer.disconnect();
      window.removeEventListener("blur", blur);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onpointercancel =
        canvas.onlostpointercapture =
          null;
      const meshes = [...banks.flat(), ...targets, ...hits];
      new Set([...meshes.map((m) => m.geometry), ...extraGeos]).forEach((g) => g.dispose());
      new Set([
        ...meshes.map((m) => m.material as T.Material),
        ...(original as T.Material[]),
      ]).forEach((m) => m.dispose());
      accent.dispose();
      renderer.dispose();
    };
  }, [instrument, closeup, center, strum, fluteFingering, inspect]);

  return (
    <canvas
      ref={ref}
      className="studio-canvas"
      aria-label={ARIA_LABELS[instrument]}
    />
  );
}
