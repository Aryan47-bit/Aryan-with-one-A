import {animateExit,systemSound} from "./system-feedback";
import { create } from "zustand";
import { initial, reduce, restore, valid, type State, type Id } from "./wm";
import { VirtualFileSystem, type VfsNode } from "./vfs";
export const safe = new URLSearchParams(location.search).get("safe") === "1";
const defaults = {
  names: ["Work", "Play", "Studio", "Lab"],
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  theme: "phosphor",
  wall: true,
  time24: false,
  sounds: false,
};
export type Prefs = typeof defaults;
export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: number;
  appId?: Id;
};
type Data = { desk: State; prefs: Prefs; draft: string };
type Store = Data & {
  warning: string;
  vfs: VirtualFileSystem;
  vfsRev: number;
  activeNoteId: string;
  notifications: NotificationItem[];
  dnd: boolean;
  dispatch: (a: Parameters<typeof reduce>[1]) => void;
  settings: (p: Partial<Prefs>) => void;
  edit: (s: string) => void;
  bumpVfs: () => void;
  openFileInNotes: (fileId: string) => void;
  notify: (title: string, body: string, appId?: Id) => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
  setDnd: (dnd: boolean) => void;
};
export const area = () => {
  const el = document.getElementById("area");
  return {
    width: el?.clientWidth ?? innerWidth,
    height: el?.clientHeight ?? Math.max(240, innerHeight - 100),
  };
};
export const useOS = create<Store>((set, get) => ({
  desk: initial(),
  prefs: defaults,
  draft: "",
  warning: "",
  vfs: new VirtualFileSystem(),
  vfsRev: 0,
  activeNoteId: "scratchpad",
  notifications: [],
  dnd: false,
  dispatch: (action) => {
    const {desk,prefs,dnd}=get();
    const next=reduce(desk,action);
    if(prefs.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches &&
       ["close","min","hide"].includes(action.type)){
      const frames=document.querySelectorAll<HTMLElement>(".window:not([hidden])");
      for(const frame of frames){
        if(action.type==="hide"||("id" in action&&frame.dataset.id===action.id))
          animateExit(frame,action.type!=="close");
      }
    }
    if(prefs.sounds&&!dnd&&navigator.userActivation?.hasBeenActive)
      systemSound(action.type==="hide"?"min":action.type);
    set({desk:next});
  },
  settings: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
  edit: (draft) => set({ draft }),
  bumpVfs: () => set((s) => ({ vfsRev: s.vfsRev + 1 })),
  openFileInNotes: (fileId) => {
    set({ activeNoteId: fileId });
    get().dispatch({ type: "open", id: "notes", area: area() });
  },
  notify: (title, body, appId) => {
    if (get().dnd) return;
    if (get().prefs.sounds && navigator.userActivation?.hasBeenActive) systemSound("notice");
    const item: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      body,
      time: Date.now(),
      appId,
    };
    set((s) => ({
      notifications: [item, ...s.notifications].slice(0, 20),
    }));
  },
  dismissNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),
  setDnd: (dnd) => set({ dnd }),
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
      const database = db;
      function read<T>(key:string):Promise<T> {
        return new Promise((resolve,reject)=>{
          const request=database.transaction("shell").objectStore("shell").get(key);
          request.onsuccess=()=>resolve(request.result);
          request.onerror=()=>reject(request.error);
        });
      }
      const [session,nodes]=await Promise.all([read<Data|undefined>("session"),read<VfsNode[]|undefined>("vfs")]);
      data=session;
      const persist=(snapshot:VfsNode[])=>{
        try{
          const transaction=database.transaction("shell","readwrite");
          transaction.onabort=fail;
          transaction.objectStore("shell").put(snapshot,"vfs");
        }catch{fail()}
        useOS.getState().bumpVfs();
      };
      useOS.setState({vfs:new VirtualFileSystem(nodes,persist)});
      let tabDesk: State | null = null;
      try {
        const rawTab = sessionStorage.getItem("aryanos-tab-desk");
        if (rawTab) tabDesk = restore(rawTab);
      } catch {
        tabDesk = null;
      }
      if (data) {
        const p = data.prefs;
        if (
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
        useOS.setState({
          desk: tabDesk ?? initial(),
          prefs: { ...defaults, ...p, sounds: p.sounds === true },
          draft: data.draft,
        });
      }
      if (!tabDesk) openApp("welcome");
    } catch {
      db = undefined;
      data = undefined;
      fail();
      openApp("welcome");
    }
  handleURL();
  if (db) {
    const database = db;
    let stopped = false;
    const write = ({ desk, prefs, draft }: Store) => {
      try {
        sessionStorage.setItem("aryanos-tab-desk", JSON.stringify(desk));
      } catch {
        /* ignore */
      }
      if (stopped) return;
      const error = () => {
        stopped = true;
        fail();
      };
      try {
        const tx = database.transaction("shell", "readwrite");
        tx.onabort = error;
        tx.objectStore("shell").put({ desk: initial(), prefs, draft }, "session");
      } catch {
        error();
      }
    };
    write(useOS.getState());
    useOS.subscribe(write);
  }
  const hasTabDesk = (() => {
    try {
      return Boolean(sessionStorage.getItem("aryanos-tab-desk"));
    } catch {
      return false;
    }
  })();
  return !hasTabDesk && !safe && useOS.getState().prefs.motion && !location.search;
}
