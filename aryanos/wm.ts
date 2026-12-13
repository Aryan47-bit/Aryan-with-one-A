export const registry = {
  welcome: { title: "Welcome", keywords: "start introduction" },
  about: { title: "About Aryan", keywords: "profile education skills" },
  projects: { title: "Projects", keywords: "software work repositories" },
  resume: { title: "Résumé", keywords: "resume cv experience print" },
  contact: { title: "Contact", keywords: "links github linkedin" },
  settings: {
    title: "Settings",
    keywords: "preferences appearance motion workspaces",
  },
  help: { title: "Help", keywords: "guide shortcuts keyboard" },
  notes: { title: "Notes", keywords: "text scratchpad" },
  home: { title: "Home", keywords: "files explorer vfs folders" },
  console: { title: "Console", keywords: "terminal shell commands" },
  studio: { title: "Studio", keywords: "music guitar piano instruments" },
  arcade: { title: "Arcade", keywords: "games 2048 minesweeper snake sudoku checkers" },
  codelab: { title: "CodeLab", keywords: "python cpp compiler ide code" },
  "project-lab": { title: "Project Lab", keywords: "neural network pystl freshgate fog vcs raunak algorithms" },
  calculator: { title: "Calculator", keywords: "math trig hex binary calc" },
  monitor: { title: "System Monitor", keywords: "tasks uptime storage windows" },
  gallery: { title: "Gallery", keywords: "diagrams schematics projects" },
} as const;
export type Id = keyof typeof registry;
export const ids = Object.keys(registry) as Id[];
export const valid = (s: unknown): s is Id =>
  typeof s === "string" && Object.hasOwn(registry, s);
export type Area = { width: number; height: number };
export type Rect = Area & { x: number; y: number };
export type Mode = "normal" | "left" | "right" | "max";
export type Win = {
  id: Id;
  rect: Rect;
  mode: Mode;
  min: boolean;
  space: number;
};
export type State = { version: 1; space: number; windows: Win[] };
export const initial = (): State => ({ version: 1, space: 0, windows: [] });
export const focus = (s: State) =>
  s.windows.findLast((w) => !w.min && w.space === s.space)?.id;
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));
export function fit(r: Rect, a: Area) {
  const width = clamp(r.width, 340, a.width),
    height = clamp(r.height, 240, a.height);
  return {
    width,
    height,
    x: clamp(r.x, 0, a.width - width),
    y: clamp(r.y, 0, a.height - height),
  };
}
export function bounds(w: Win, a: Area): Rect {
  const mid = Math.floor(a.width / 2);
  switch (w.mode) {
    case "left":
      return { ...a, x: 0, y: 0, width: mid };
    case "right":
      return { ...a, x: mid, y: 0, width: a.width - mid };
    case "max":
      return { ...a, x: 0, y: 0 };
    default:
      return fit(w.rect, a);
  }
}
export function resize(r: Rect, edge: string, dx: number, dy: number, a: Area) {
  const right = r.x + r.width,
    bottom = r.y + r.height;
  const x = edge.includes("w")
    ? clamp(r.x + dx, 0, Math.max(0, right - 340))
    : r.x;
  const y = edge.includes("n")
    ? clamp(r.y + dy, 0, Math.max(0, bottom - 240))
    : r.y;
  return fit(
    {
      x,
      y,
      width: edge.includes("e") ? r.width + dx : right - x,
      height: edge.includes("s") ? r.height + dy : bottom - y,
    },
    a,
  );
}
type Action =
  | { type: "open"; id: Id; area: Area }
  | { type: "space"; value: number }
  | { type: "hide" }
  | { type: "close" | "min" | "focus"; id: Id }
  | { type: "mode"; id: Id; value: Mode }
  | { type: "move"; id: Id; value: number }
  | { type: "rect"; id: Id; value: Rect };
export function reduce(s: State, a: Action): State {
  if (a.type === "space") return { ...s, space: a.value };
  if (a.type === "hide")
    return {
      ...s,
      windows: s.windows.map((w) =>
        w.space === s.space ? { ...w, min: true } : w,
      ),
    };
  const found = s.windows.find((w) => w.id === a.id);
  const rest = s.windows.filter((w) => w.id !== a.id);
  if (a.type === "close") return { ...s, windows: rest };
  if (!found && a.type === "open") {
    const { id, area } = a;
    const width = id === "welcome" ? 628 : id === "contact" ? 450 : id === "arcade" ? 930 : 650,
      height = id === "welcome" ? 394 : id === "contact" ? 360 : id === "arcade" ? 720 : 510;
    const shift = (rest.filter((w) => w.space === s.space).length % 5) * 26;
    const rect = fit(
      {
        width,
        height,
        x: Math.round((area.width - width) * 0.46) + shift,
        y: Math.round((area.height - height) * 0.46) + shift,
      },
      area,
    );
    return {
      ...s,
      windows: [
        ...rest,
        { id, space: s.space, min: false, mode: "normal", rect },
      ],
    };
  }
  if (!found) return s;
  const w = { ...found, min: false };
  if (a.type === "min") w.min = true;
  if (a.type === "mode") w.mode = a.value;
  if (a.type === "move") w.space = a.value;
  if (a.type === "rect") {
    w.mode = "normal";
    w.rect = a.value;
  }
  return {
    ...s,
    space: a.type === "open" ? w.space : s.space,
    windows: [...rest, w],
  };
}
function space(n: number) {
  return Number.isInteger(n) && n >= 0 && n < 4;
}
export function restore(raw: string): State | null {
  try {
    const s = JSON.parse(raw) as State;
    if (
      s.version !== 1 ||
      !space(s.space) ||
      !Array.isArray(s.windows)
    )
      return null;
    const seen = new Set();
    // Older sessions may contain the retired Music Player window.
    const retained = s.windows.filter(window => (window as {id: string})?.id !== "player");
    if (retained.length > ids.length) return null;
    const windows = retained.map(({ id, mode, rect, min, space: slot }) => {
      if (
        !valid(id) ||
        seen.has(id) ||
        !space(slot) ||
        typeof min !== "boolean" ||
        !["left", "right", "max", "normal"].includes(mode)
      )
        throw Error();
      seen.add(id);
      const { x, y, width, height } = rect;
      if (
        ![x, y, width, height].every(
          (n) => Number.isFinite(n) && n >= 0 && n < 100000,
        ) ||
        !width ||
        !height
      )
        throw Error();
      return { id, mode, min, space: slot, rect: { x, y, width, height } };
    });
    return { version: 1, space: s.space, windows };
  } catch {
    return null;
  }
}
