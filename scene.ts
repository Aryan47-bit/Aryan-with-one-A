import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { models } from "./models";
export function studio(
  canvas: HTMLCanvasElement,
  choose: (n: number, e: PointerEvent) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.77;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.z = 30;
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.04).texture;
  room.dispose();
  pm.dispose();
  const light = new T.DirectionalLight(0xffebca, 1.65);
  light.position.set(-4, 6, 6);
  scene.add(light);
  const { banks, targets } = models(),
    root = new T.Group(),
    accent = new T.MeshStandardMaterial({ color: 0xf35a24 });
  scene.add(root);
  const parts = banks.map((bank) =>
    bank.map((mesh) => {
      root.add(mesh);
      return {
        mesh,
        p: mesh.position.clone(),
        q: mesh.quaternion.clone(),
        s: mesh.scale.clone(),
        mat: mesh.material,
      };
    }),
  );
  targets.forEach((m) => {
    root.add(m);
    m.visible = false;
  });
  const ray = new T.Raycaster();
  let current = 0,
    pose = 0,
    playing = false,
    reduced = false,
    held = -1,
    frame = 0,
    stamp = 0,
    travel = 0;
  let active: number[] = [],
    fingering = "";
  let encore = 0;
  const places = [
    [-3.25, 0.25, 0.79],
    [1.3, 2.1, 0.65],
    [1.1, -1.45, 0.55],
    [0.6, -3.95, 0.79],
  ];
  function draw() {
    frame = 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(1.6, devicePixelRatio);
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    ) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    }
    const a = Math.floor(pose),
      b = Math.min(3, a + 1),
      t = pose - a;
    current = Math.round(pose);
    const g = 1 - Math.min(1, pose),
      zoom = playing ? 1 : 1 + 1.1 * Math.sin(Math.PI * travel) * g;
    const extent =
      playing && current !== 0 ? [5.4, 4.2, 3.9, 2.2][current] : 5.4;
    camera.top = Math.max(extent, (5.4 * h) / w) / zoom;
    camera.right = (camera.top * w) / h;
    camera.bottom = -camera.top;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    root.rotation.z =
      (playing ? 0 : -0.54) * g + 0.28 * Math.max(0, pose - 2) * (1 - encore);
    root.rotation.y = playing ? 0 : 0.17 * g;
    root.rotation.x = -0.4 * Math.max(0, 1 - Math.abs(pose - 1));
    root.position.y = (playing ? 0 : -2.6 * Math.sin(2 * Math.PI * travel)) * g;
    const pulse = reduced
      ? 0
      : Math.max(0, 1 - (performance.now() - stamp) / 350);
    parts.forEach((bank, k) =>
      bank.forEach(({ mesh, p, q, s, mat }, i) => {
        mesh.visible = k === current || encore > 0;
        if (!mesh.visible) return;
        mesh.position.copy(p);
        mesh.quaternion.copy(q);
        mesh.scale.copy(s);
        mesh.material = mat;
        if (encore > 0) {
          const [x, y, size] = places[k];
          const scale = (k === 3 ? 1 - encore : 0) + size * encore;
          mesh.position.multiplyScalar(scale);
          mesh.position.x += x * encore;
          mesh.position.y += y * encore;
          mesh.scale.multiplyScalar(scale);
          return;
        }
        if (t) {
          const other = parts[k === a ? b : a][i],
            amount = k === a ? t : 1 - t;
          if (other) {
            mesh.position.lerp(other.p, amount);
            mesh.quaternion.slerp(other.q, amount);
            mesh.scale.lerp(other.s, amount);
            if (mesh.geometry !== other.mesh.geometry)
              mesh.scale.multiplyScalar(1 - 2 * amount);
          } else mesh.scale.multiplyScalar(1 - amount * 2);
          mesh.position.z += Math.sin(i) * Math.sin(t * Math.PI) * 0.65;
        }
        const id = mesh.userData.id;
        if (
          id >= 0 &&
          (k === 0
            ? active.some((n) => Math.floor(n / 23) === id / 23)
            : k === 3
              ? playing && fingering.includes((id - 100).toString(16))
              : active.includes(id))
        ) {
          if (k === 0)
            mesh.position.x +=
              pulse * 0.028 * Math.sin(performance.now() * 0.15);
          else if (k === 2) mesh.rotation.x += 0.23 * pulse;
          else mesh.position.z -= 0.084;
          mesh.material = accent;
        }
      }),
    );
    renderer.render(scene, camera);
    if (pulse && held >= 0) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(request).observe(canvas);
  const strokes = new Map<number, number>();
  function pick(e: PointerEvent) {
    if (!playing) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(
      current === 0 ? targets : banks[current],
    )[0];
    if (hit && hit.object.userData.id !== -1) {
      const id = hit.object.userData.id;
      if (
        e.type === "pointermove" &&
        (id < 200 || strokes.get(e.pointerId) === id)
      )
        return;
      if (current === 0 && id >= 200) strokes.set(e.pointerId, id);
      canvas.setPointerCapture(e.pointerId);
      choose(id, e);
    }
  }
  canvas.onpointerdown = pick;
  canvas.onpointermove = (e) => {
    if (strokes.has(e.pointerId)) pick(e);
  };
  canvas.onlostpointercapture = (e) => strokes.delete(e.pointerId);
  return (
    v: number,
    path: number,
    play: boolean,
    reduce: boolean,
    n: number,
    pressed: number[],
    keys: string,
    finale: number,
  ) => {
    encore = finale;
    active = pressed;
    fingering = keys;
    if (held !== n) stamp = performance.now();
    held = n;
    pose = v;
    travel = path;
    playing = play;
    reduced = reduce;
    request();
  };
}
