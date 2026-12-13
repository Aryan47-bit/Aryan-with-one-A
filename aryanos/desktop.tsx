import {systemSound} from "./system-feedback";
import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointer,
} from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation } from "react-router";
import {
  Monitor,
  Cpu,
  FolderOpen,
  FileText,
  Mail,
  Settings,
  BookOpen,
  NotebookPen,
  Minus,
  Square,
  Copy,
  X,
  Search,
  LayoutGrid,
  PanelsTopLeft,
  ArrowUpRight,
  ChevronDown,
  PanelLeft,
  PanelRight,
  Maximize,
  MonitorDown,
  ArrowLeft,
  HardDrive,
  Terminal,
  Gamepad2,
  Music,
  Code2,
  FlaskConical,
  Calculator,
  Activity,
  Image,
  Bell,
} from "lucide-react";
import { projects } from "../profile";
import { area, boot, handleURL, openApp, useOS, safe } from "./session";
import {
  registry,
  ids,
  focus,
  bounds,
  fit,
  resize,
  type Win,
  type Id,
  type Mode,
  type Rect,
} from "./wm";
import { Landscape } from "./art";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "./desktop.css";

const App = lazy(() => import("./apps"));
const icons = {
  welcome: Monitor,
  about: Cpu,
  projects: FolderOpen,
  resume: FileText,
  contact: Mail,
  settings: Settings,
  help: BookOpen,
  notes: NotebookPen,
  home: HardDrive,
  console: Terminal,
  studio: Music,
  arcade: Gamepad2,
  codelab: Code2,
  "project-lab": FlaskConical,
  calculator: Calculator,
  monitor: Activity,
  gallery: Image,
};
function Icon({ id }: { id: Id }) {
  const Shape = icons[id];
  return <Shape className={"icon " + id} aria-hidden />;
}
const dispatch = useOS.getState().dispatch;
const mobile = () => innerWidth < 720 || innerHeight < 480;
class Boundary extends Component<{ id: Id; children: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    const id = this.props.id;
    return this.state.error ? (
      <>
        <p>{registry[id].title} could not open.</p>
        <button onClick={() => this.setState({ error: false })}>Retry</button>
        <button onClick={() => dispatch({ type: "close", id })}>Close</button>
        <button
          onClick={() =>
            navigator.clipboard?.writeText("AryanOS: " + id + " render failed")
          }
        >
          Copy diagnostic
        </button>
      </>
    ) : (
      this.props.children
    );
  }
}
type Overlay = {
  kind: "programs" | "overview" | "context" | "window" | "spaces" | "notifications";
  x?: number;
  y?: number;
  id?: Id;
};
type Show = (o: Overlay | null) => void;
const rectStyle = (r: Rect) => ({
  left: r.x,
  top: r.y,
  width: r.width,
  height: r.height,
});
function Frame({
  w,
  z,
  active,
  show,
  small,
  screen,
  hidden,
}: {
  w: Win;
  z: number;
  active: boolean;
  show: Show;
  small: boolean;
  screen: ReturnType<typeof area>;
  hidden: boolean;
}) {
  const el = useRef<HTMLElement>(null),
    cancel = useRef<() => void>(() => {});
  const { id, mode } = w;
  const toggle = () =>
    dispatch({ type: "mode", id, value: mode === "max" ? "normal" : "max" });
  useLayoutEffect(() => {
    if (active && !el.current?.contains(document.activeElement))
      el.current?.focus({ preventScroll: true });
    if (!active) cancel.current();
  }, [active]);
  useEffect(() => () => cancel.current(), []);
  const previousMode=useRef(mode);
  useLayoutEffect(()=>{
    const changed=previousMode.current!==mode;
    previousMode.current=mode;
    if(!changed||hidden||small||!useOS.getState().prefs.motion||
       matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const animation=el.current?.animate(
      [{opacity:.83,scale:".985"},{opacity:1,scale:"1"}],
      {duration:160,easing:"cubic-bezier(.2,.8,.2,1)"},
    );
    return ()=>animation?.cancel();
  },[mode,hidden,small]);
  function drag(e: ReactPointer<HTMLElement>, edge = "") {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      small ||
      (e.target as HTMLElement).closest("button")
    )
      return;
    const handle = e.currentTarget,
      node = el.current!,
      parent = node.parentElement!,
      preview = document.getElementById("preview")!;
    const start = bounds(w, screen),
      origin = parent.getBoundingClientRect(),
      cx = e.clientX,
      cy = e.clientY;
    let next = start,
      snap: Mode = "normal",
      moved = false,
      raf = 0;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    function paint() {
      node.style.transform =
        "translate(" + (next.x - start.x) + "px," + (next.y - start.y) + "px)";
      node.style.width = next.width + "px";
      node.style.height = next.height + "px";
      preview.hidden = snap === "normal";
      if (!preview.hidden) {
        const p = bounds({ ...w, mode: snap }, screen);
        preview.style.cssText =
          "left:" +
          p.x +
          "px;top:0;width:" +
          p.width +
          "px;height:" +
          p.height +
          "px";
      }
    }
    function move(p: PointerEvent) {
      if (p.pointerId !== e.pointerId) return;
      const dx = p.clientX - cx,
        dy = p.clientY - cy,
        x = p.clientX - origin.x,
        y = p.clientY - origin.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      moved = true;
      if (edge) next = resize(start, edge, dx, dy, screen);
      else {
        const normal = fit(w.rect, screen);
        next = fit(
          {
            ...normal,
            x: x - (normal.width * (cx - origin.x - start.x)) / start.width,
            y: y - (cy - origin.y - start.y),
          },
          screen,
        );
        snap =
          y < 24
            ? "max"
            : x < 24
              ? "left"
              : x > screen.width - 24
                ? "right"
                : "normal";
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    }
    function finish(commit = false) {
      cancelAnimationFrame(raf);
      node.style.transform = "";
      node.style.width = start.width + "px";
      node.style.height = start.height + "px";
      preview.hidden = true;
      handle.onpointermove =
        handle.onpointerup =
        handle.onlostpointercapture =
        handle.onpointercancel =
          null;
      removeEventListener("keydown", esc);
      removeEventListener("blur", abort);
      removeEventListener("resize", abort);
      cancel.current = () => {};
      if (handle.hasPointerCapture(e.pointerId))
        handle.releasePointerCapture(e.pointerId);
      if (commit && moved)
        dispatch(
          snap === "normal"
            ? { type: "rect", id, value: next }
            : { type: "mode", id, value: snap },
        );
    }
    function abort() {
      finish();
    }
    function esc(p: KeyboardEvent) {
      if (p.key === "Escape") abort();
    }
    cancel.current = abort;
    addEventListener("keydown", esc);
    addEventListener("blur", abort);
    addEventListener("resize", abort);
    handle.onpointermove = move;
    handle.onpointerup = (p) => {
      move(p);
      finish(true);
    };
    handle.onpointercancel = handle.onlostpointercapture = abort;
  }
  const style = small ? { inset: 0 } : rectStyle(bounds(w, screen));
  return (
    <section
      ref={el}
      data-id={id}
      className={"window " + (active ? "active" : "")}
      hidden={hidden}
      role="region"
      aria-label={registry[id].title}
      tabIndex={-1}
      style={{ ...style, zIndex: z + 2 }}
      onFocusCapture={() => {
        if (!active) dispatch({ type: "focus", id });
      }}
      onPointerDownCapture={() => {
        if (!active) dispatch({ type: "focus", id });
      }}
    >
      <div
        className="title"
        onKeyDown={(e) => {
          if (
            small ||
            !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              e.key,
            ) ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey
          )
            return;
          e.preventDefault();
          const dx =
              e.key === "ArrowLeft" ? -16 : e.key === "ArrowRight" ? 16 : 0,
            dy = e.key === "ArrowUp" ? -16 : e.key === "ArrowDown" ? 16 : 0;
          const r = fit(w.rect, screen);
          dispatch({
            type: "rect",
            id,
            value: e.shiftKey
              ? resize(r, "se", dx, dy, screen)
              : fit({ ...r, x: r.x + dx, y: r.y + dy }, screen),
          });
        }}
        onPointerDown={(e) => drag(e)}
        onDoubleClick={(e) => {
          if (!small && !(e.target as HTMLElement).closest("button")) toggle();
        }}
      >
        <button
          aria-label="Window menu"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            show({ kind: "window", id, x: r.left, y: r.bottom });
          }}
        >
          <Icon id={id} />
        </button>
        <b>{registry[id].title}</b>
        <button
          aria-label={small ? "Back to desktop" : "Minimize"}
          onClick={() =>
            dispatch(small ? { type: "hide" } : { type: "min", id })
          }
        >
          {small ? <ArrowLeft /> : <Minus />}
        </button>
        {!small && (
          <button
            aria-label={mode === "max" ? "Restore" : "Maximize"}
            onClick={toggle}
          >
            {mode === "max" ? <Copy /> : <Square />}
          </button>
        )}
        <button
          className="close"
          aria-label="Close"
          onClick={() => dispatch({ type: "close", id })}
        >
          <X />
        </button>
      </div>
      <div className={"body " + id}>
        <Boundary id={id}>
          <Suspense fallback={<p>Opening…</p>}>
            <App id={id} />
          </Suspense>
        </Boundary>
      </div>
      {!small &&
        mode === "normal" &&
        ["n", "e", "w", "s", "ne", "nw", "se", "sw"].map((d) => (
          <div
            key={d}
            className={"handle " + d}
            data-edge={d}
            onPointerDown={(e) => drag(e, d)}
          />
        ))}
    </section>
  );
}
function Clock() {
  const [now, set] = useState(new Date()),
    time24 = useOS((s) => s.prefs.time24);
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time className="system-clock" dateTime={now.toISOString()} title={now.toLocaleDateString()}>
      <span className="clock-date">{now.toLocaleDateString(undefined, {weekday:"short",month:"short",day:"numeric"})}</span>
      <b>{now.toLocaleTimeString(undefined, {hour:"2-digit",minute:"2-digit",hour12:!time24})}</b>
    </time>
  );
}
function Menu({
  menu,
  show,
  selected,
}: {
  menu: Overlay;
  show: Show;
  selected: Id;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [query, set] = useState("");
  const { windows, space } = useOS((s) => s.desk),
    names = useOS((s) => s.prefs.names),
    vfs = useOS((s) => s.vfs),
    notifications = useOS((s) => s.notifications),
    dnd = useOS((s) => s.dnd),
    setDnd = useOS((s) => s.setDnd),
    dismissNotification = useOS((s) => s.dismissNotification),
    clearNotifications = useOS((s) => s.clearNotifications);
  const { kind, id } = menu;
  const q = query.trim().toLowerCase();
  const matches = ids.filter((i) =>
    (registry[i].title + " " + registry[i].keywords)
      .toLowerCase()
      .includes(q),
  );
  const projectMatches = q
    ? projects.filter((p) => (p.title + " " + p.stack).toLowerCase().includes(q))
    : [];
  const fileMatches = q
    ? vfs
        .snapshot()
        .filter((f) => f.kind === "file" && f.parentId !== "trash" && f.name.toLowerCase().includes(q))
        .slice(0, 6)
    : [];
  useLayoutEffect(() => {
    const d = ref.current!,
      opener = document.activeElement;
    d.showModal();
    if (menu.x !== undefined) {
      d.style.left =
        Math.max(4, Math.min(menu.x, innerWidth - d.offsetWidth - 6)) + "px";
      d.style.top =
        Math.max(4, Math.min(menu.y!, innerHeight - d.offsetHeight - 6)) + "px";
    }
    d.querySelector("input")?.focus();
    return () => {
      d.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, [menu]);
  function run(fn: () => void) {
    ref.current?.close();
    show(null);
    fn();
  }
  const open = (i: Id) => run(() => openApp(i));
  return (
    <dialog
      aria-label={kind}
      ref={ref}
      className={kind === "window" ? "windowMenu" : kind}
      onCancel={() => show(null)}
      onClick={(e) => {
        if (e.target === ref.current) show(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          show(null);
          return;
        }
        if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
        const list = [...ref.current!.querySelectorAll("button")];
        if (list.length) {
          e.preventDefault();
          const index = list.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          list[
            (index +
              (e.key === "ArrowDown" ? 1 : index < 0 ? 0 : -1) +
              list.length) %
              list.length
          ].focus();
        }
      }}
    >
      <div className="menuContent">
        {kind === "programs" && (
          <>
            <h3>Programs</h3>
            <input
              type="search"
              aria-label="Search programs"
              placeholder="Search programs…"
              value={query}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches.length) open(matches[0]);
              }}
            />
            {matches.map((i) => (
              <button key={i} onClick={() => open(i)}>
                <Icon id={i} />
                {registry[i].title}
              </button>
            ))}
            {projectMatches.map((p) => (
              <button key={`proj-${p.slug}`} onClick={() => open("project-lab")}>
                <FlaskConical aria-hidden />
                Project: {p.title}
              </button>
            ))}
            {fileMatches.map((f) => (
              <button
                key={`file-${f.id}`}
                onClick={() =>
                  run(() => {
                    if (/\.(py|cpp|h)$/i.test(f.name)) openApp("codelab");
                    else useOS.getState().openFileInNotes(f.id);
                  })
                }
              >
                <FileText aria-hidden />
                File: {f.name}
              </button>
            ))}
            {!matches.length && !projectMatches.length && !fileMatches.length && (
              <p>No programs found</p>
            )}
          </>
        )}
        {kind === "notifications" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Notifications</h3>
              <div style={{ display: "flex", gap: "6px" }}>
                <button onClick={() => setDnd(!dnd)} aria-pressed={dnd}>
                  {dnd ? "DND On" : "DND Off"}
                </button>
                {notifications.length > 0 && (
                  <button onClick={() => clearNotifications()}>Clear</button>
                )}
              </div>
            </div>
            {notifications.length === 0 ? (
              <p style={{ color: "var(--muted)", marginTop: "8px" }}>No notifications.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 0",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <div style={{ fontSize: "13px" }}>
                    <strong>{n.title}</strong>
                    <div style={{ color: "var(--muted)" }}>{n.body}</div>
                  </div>
                  <button onClick={() => dismissNotification(n.id)}>×</button>
                </div>
              ))
            )}
          </>
        )}
        {kind === "context" && (
          <>
            <button onClick={() => open(selected)}>
              Open {registry[selected].title}
            </button>
            <button
              onClick={() =>
                run(() => {
                  const s = useOS.getState();
                  if (
                    s.draft &&
                    !confirm(
                      "Replace the current scratchpad draft? Cancel to keep it.",
                    )
                  )
                    return;
                  s.edit("");
                  openApp("notes");
                })
              }
            >
              New note
            </button>
            <button onClick={() => open("settings")}>Settings</button>
            <button
              onClick={() =>
                run(() => window.dispatchEvent(new Event("resize")))
              }
            >
              Refresh desktop
            </button>
            <button onClick={() => run(() => dispatch({ type: "hide" }))}>
              Show desktop
            </button>
          </>
        )}
        {kind === "window" && id && (
          <>
            {!mobile() &&
              (["normal", "left", "right", "max"] as const).map((value, i) => {
                const Glyph = [Copy, PanelLeft, PanelRight, Maximize][i];
                return (
                  <button
                    key={value}
                    onClick={() =>
                      run(() => dispatch({ type: "mode", id, value }))
                    }
                  >
                    <Glyph />
                    {["Restore", "Snap left", "Snap right", "Maximize"][i]}
                  </button>
                );
              })}
            <h3>Move to</h3>
            {names.map(
              (name, i) =>
                windows.find((w) => w.id === id)?.space !== i && (
                  <button
                    key={i}
                    onClick={() =>
                      run(() => dispatch({ type: "move", id, value: i }))
                    }
                  >
                    {name}
                  </button>
                ),
            )}
            <button onClick={() => run(() => dispatch({ type: "close", id }))}>
              <X />
              Close
            </button>
          </>
        )}
        {kind === "spaces" &&
          names.map((name, i) => (
            <button
              key={i}
              aria-pressed={space === i}
              onClick={() => run(() => dispatch({ type: "space", value: i }))}
            >
              {i + 1} · {name}
            </button>
          ))}
        {kind === "overview" && (
          <>
            <h3>Window overview</h3>
            {windows.map((w) => (
              <div key={w.id} className="entry">
                <button onClick={() => open(w.id)}>
                  <Icon id={w.id} />
                  {registry[w.id].title} · {names[w.space]}{" "}
                  {w.min ? "(minimized)" : ""}
                </button>
                <button
                  aria-label={"Close " + registry[w.id].title}
                  onClick={() =>
                    run(() => dispatch({ type: "close", id: w.id }))
                  }
                >
                  <X />
                </button>
              </div>
            ))}
            {!windows.length && <p>No windows open</p>}
            <button onClick={() => run(() => dispatch({ type: "hide" }))}>
              Show desktop
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
function Desktop({ first }: { first: boolean }) {
  const [booting, skip] = useState(first),
    [menu, setMenu] = useState<Overlay | null>(null),
    [selected, select] = useState<Id>("welcome");
  const desk = useOS((s) => s.desk),
    prefs = useOS((s) => s.prefs),
    warning = useOS((s) => s.warning),
    current = focus(desk),
    [screen, set] = useState(area);
  const small = screen.width < 720 || screen.height < 380;
  const route = useLocation(),
    previous = useRef(route.key);
  useEffect(() => {
    if (previous.current !== route.key) {
      previous.current = route.key;
      handleURL();
    }
  }, [route]);
  useEffect(() => {
    const timeout = setTimeout(() => skip(false), 1550);
    const refresh = () => set(area());
    const observer = new ResizeObserver(refresh);
    observer.observe(document.getElementById("area")!);
    addEventListener("resize", refresh);
    return () => {
      clearTimeout(timeout);
      observer.disconnect();
      removeEventListener("resize", refresh);
    };
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (booting) {
        if (e.key === "Escape") skip(false);
        return;
      }
      if (menu || e.repeat || e.isComposing) return;
      const editable = (e.target as Element)?.closest?.(
        "input,textarea,select,[contenteditable]",
      );
      if (e.ctrlKey && e.key.toLowerCase() === "k" && !editable) {
        e.preventDefault();
        show({ kind: "programs" });
      }
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;
      if (e.code === "Space") show({ kind: "programs" });
      else if (e.code === "Tab") show({ kind: "overview" });
      else if (e.code === "KeyD") dispatch({ type: "hide" });
      else if (/^Digit[1-4]$/.test(e.code))
        dispatch({ type: "space", value: Number(e.code.at(-1)) - 1 });
      else return;
      e.preventDefault();
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [booting, menu]);
  function show(next: Overlay | null) {
    const {prefs,dnd}=useOS.getState();
    if(next && prefs.sounds && !dnd) systemSound("menu");
    setMenu(next);
  }
  const popup = (kind: Overlay["kind"]) => () => show({ kind });
  const running = desk.windows.filter((w) => w.space === desk.space);
  return (
    <div className={"os " + prefs.theme + (prefs.motion ? " motion" : "")}>
      {booting && (
        <div className="boot">
          <b>AryanOS</b>
          <p>
            Program registry loaded
            <br />
            Storage checked
            <br />
            Desktop mounted
          </p>
          <button autoFocus onClick={() => skip(false)}>
            Skip boot
          </button>{" "}
          <a href="/portfolio/">Quick portfolio</a>
        </div>
      )}
      <div className="shell" inert={booting}>
        <header>
          <button
            className="brand"
            title="Welcome"
            onClick={() => openApp("welcome")}
          >
            <strong>A&gt;</strong>AryanOS
          </button>
          <button
            className="spaceSelect"
            onClick={popup("spaces")}
            title="Workspaces"
          >
            {desk.space + 1} · {prefs.names[desk.space]} <ChevronDown />
          </button>
          <div className="dots">
            {prefs.names.map((name, i) => (
              <button
                key={i}
                aria-label={i + 1 + " Switch to " + name}
                title={name}
                aria-pressed={desk.space === i}
                onClick={() => dispatch({ type: "space", value: i })}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <a href="/portfolio/">
            Quick portfolio <ArrowUpRight />
          </a>
          <button aria-label="Search" onClick={popup("programs")}>
            <Search />
          </button>
          <button
            aria-label="Notifications"
            onClick={popup("notifications")}
            title="Notifications"
          >
            <Bell />
          </button>
          <Clock />
        </header>
        <main
          id="area"
          onContextMenu={(e) => {
            if ((e.target as HTMLElement).closest(".window")) return;
            e.preventDefault();
            show({ kind: "context", x: e.clientX, y: e.clientY });
          }}
        >
          {prefs.wall && !safe && (
            <Landscape
              motion={
                prefs.motion && !running.some((w) => !w.min && w.mode === "max")
              }
            />
          )}
          <div className="shortcuts">
            {(
              [
                "about",
                "projects",
                "resume",
                "contact",
                "notes",
                "settings",
              ] as Id[]
            ).map((id) => (
              <button
                key={id}
                aria-pressed={selected === id}
                onContextMenu={() => select(id)}
                onPointerDown={(e) => {
                  e.currentTarget.dataset.touch = String(
                    e.pointerType === "touch",
                  );
                }}
                onClick={(e) => {
                  select(id);
                  if (
                    !e.detail ||
                    small ||
                    e.currentTarget.dataset.touch === "true" ||
                    e.detail === 2
                  )
                    openApp(id);
                }}
              >
                <Icon id={id} />
                {registry[id].title}
              </button>
            ))}
          </div>
          {warning && (
            <div role="status" className="warning">
              {warning}
            </div>
          )}
          <div id="preview" hidden />
          {[...desk.windows]
            .sort((a, b) => a.id.localeCompare(b.id))
            .map((w) => (
              <Frame
                key={w.id}
                w={w}
                z={desk.windows.indexOf(w)}
                active={current === w.id}
                hidden={
                  w.min || w.space !== desk.space || (small && current !== w.id)
                }
                small={small}
                show={show}
                screen={screen}
              />
            ))}
        </main>
        <footer>
          <button className="program" onClick={popup("programs")}>
            <LayoutGrid />
            Programs
          </button>
          <button aria-label="Overview" onClick={popup("overview")}>
            <PanelsTopLeft />
          </button>
          <div className="tasks">
            {[
              ...new Set<Id>([
                "projects",
                "notes",
                ...running.map((w) => w.id),
              ]),
            ].map((id) => {
              const win = running.find((w) => w.id === id);
              return (
                <button
                  key={id}
                  className={win ? "running" : ""}
                  aria-label={"Task " + registry[id].title}
                  title={registry[id].title}
                  aria-pressed={current === id}
                  onClick={() =>
                    current === id ? dispatch({ type: "min", id }) : openApp(id)
                  }
                  onContextMenu={(e) => {
                    if (win) {
                      e.preventDefault();
                      show({ kind: "window", id, x: e.clientX, y: e.clientY });
                    }
                  }}
                >
                  <Icon id={id} />
                  {win && <span>{registry[id].title}</span>}
                </button>
              );
            })}
          </div>
          <button aria-label="Settings" onClick={() => openApp("settings")}>
            <Settings />
          </button>
          <button
            aria-label="Show desktop"
            onClick={() => dispatch({ type: "hide" })}
          >
            <MonitorDown />
          </button>
        </footer>
        {menu && <Menu menu={menu} show={show} selected={selected} />}
      </div>
    </div>
  );
}
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) {
      reloaded = true;
      location.reload();
    }
  });
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((reg) => {
      reg.update().catch(() => {});
    })
    .catch(() => {});
}
boot().then((first) =>
  createRoot(document.getElementById("root")!).render(
    <BrowserRouter>
      <Desktop first={first} />
    </BrowserRouter>,
  ),
);
