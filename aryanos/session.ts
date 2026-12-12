import { create } from "zustand";
import { initial, reduce, restore, valid, type State, type Id } from "./wm";
export const safe = new URLSearchParams(location.search).get("safe") === "1";
const defaults = {
  names: ["Work", "Play", "Studio", "Lab"],
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  theme: "phosphor",
  wall: true,
  time24: false,
};
export type Prefs = typeof defaults;
type Data = { desk: State; prefs: Prefs; draft: string };
type Store = Data & {
  warning: string;
  dispatch: (a: Parameters<typeof reduce>[1]) => void;
  settings: (p: Partial<Prefs>) => void;
  edit: (s: string) => void;
};
export const area = () => {
  const el = document.getElementById("area");
  return {
    width: el?.clientWidth ?? innerWidth,
    height: el?.clientHeight ?? Math.max(240, innerHeight - 100),
  };
};
export const useOS = create<Store>((set) => ({
  desk: initial(),
  prefs: defaults,
  draft: "",
  warning: "",
  dispatch: (a) => set((s) => ({ desk: reduce(s.desk, a) })),
  settings: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
  edit: (draft) => set({ draft }),
}));
export const openApp = (id: Id) =>
  useOS.getState().dispatch({ type: "open", id, area: area() });
export function handleURL() {
  const query = new URLSearchParams(location.search);
  const id = query.get("app");
  if (valid(id)) openApp(id);
  else if (id)
    useOS.setState({
      warning: "Unknown program. Open Programs to choose an app.",
    });
}
export async function boot() {
  let data: Data | undefined, db: IDBDatabase | undefined;
  const fail = () =>
    useOS.setState({
      warning: "Storage unavailable. Changes are session only.",
    });
  if (safe)
    useOS.setState({
      warning: "Safe mode · restore and saving disabled",
      prefs: { ...defaults, motion: false, wall: false },
    });
  else
    try {
      db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open("aryanos-v1", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("shell");
        req.onerror = req.onblocked = reject;
        req.onsuccess = () => resolve(req.result);
        setTimeout(() => reject(Error("Storage timeout")), 1800);
      });
      const store = db.transaction("shell").objectStore("shell");
      data = await new Promise<Data>((resolve, reject) => {
        const req = store.get("session");
        req.onsuccess = () => resolve(req.result);
        req.onerror = reject;
      });
      if (data) {
        const desk = restore(JSON.stringify(data.desk)),
          p = data.prefs;
        if (
          !desk ||
          typeof data.draft !== "string" ||
          !Array.isArray(p?.names) ||
          p.names.length !== 4 ||
          p.names.some(
            (s) => typeof s !== "string" || !s.trim() || s.length > 20,
          ) ||
          !["phosphor", "paper"].includes(p.theme) ||
          [p.wall, p.time24, p.motion].some((x) => typeof x !== "boolean")
        )
          throw Error("invalid data");
        useOS.setState({ desk, prefs: p, draft: data.draft });
      }
    } catch {
      db = undefined;
      data = undefined;
      fail();
    }
  if (!data) openApp("welcome");
  handleURL();
  if (db) {
    const database = db;
    let stopped = false;
    const write = ({ desk, prefs, draft }: Store) => {
      if (stopped) return;
      const error = () => {
        stopped = true;
        fail();
      };
      try {
        const tx = database.transaction("shell", "readwrite");
        tx.onabort = error;
        tx.objectStore("shell").put({ desk, prefs, draft }, "session");
      } catch {
        error();
      }
    };
    write(useOS.getState());
    useOS.subscribe(write);
  }
  return !data && !safe && useOS.getState().prefs.motion && !location.search;
}
