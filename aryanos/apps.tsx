import {systemSound} from "./system-feedback";
import { useState } from "react";
import { ArrowUpRight, ArrowRight, FolderOpen, FileText } from "lucide-react";
import { education, sections, projects, links } from "../profile";
import { Computer } from "./art";
import { openApp, useOS } from "./session";
import { HomeApp } from "./home-app";
import { ConsoleApp } from "./console-app";
import { lazy, Suspense } from "react";
import { ArcadeApp } from "./arcade-app";
import { CodeLabApp } from "./codelab-app";
import { ProjectLabApp } from "./project-lab-app";
import { CalculatorApp } from "./calculator-app";
import { MonitorApp } from "./monitor-app";
import { GalleryApp } from "./gallery-app";
import type { Id } from "./wm";
function Profile() {
  return (
    <>
      <h2>Aryan Singh</h2>
      <p>
        Computer science student interested in AI, low-latency systems and
        open-source software. I also work with music and video.
      </p>
      <h3>Education</h3>
      <p>{education}</p>
      {Object.entries(sections).map(([title, items]) => (
        <section key={title}>
          <h3>{title}</h3>
          {items.map(([k, v]) => (
            <p key={k}>
              <b>{k}</b>
              <br />
              {v}
            </p>
          ))}
        </section>
      ))}
    </>
  );
}
function Projects() {
  const [filter, set] = useState("");
  const items = projects.filter((p) =>
    [p.stack, p.title, p.body]
      .join(" ")
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  return (
    <>
      <h2>Selected projects</h2>
      <input
        type="search"
        aria-label="Filter projects"
        placeholder="Filter by title or technology"
        value={filter}
        onChange={(e) => set(e.target.value)}
      />
      {!items.length && <p>No matching projects.</p>}
      {items.map((p) => (
        <details key={p.slug}>
          <summary>{p.title}</summary>
          <p>
            {p.role} · {p.stack.replace("C++20", "C++")}
          </p>
          <p>{p.problem}</p>
          <p>{p.body}</p>
          <p>{p.evidence}</p>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <a href={"/projects/" + p.slug + "/"}>Read case study ↗</a>
            <button onClick={() => openApp("project-lab")}>Open in Project Lab</button>
          </div>
        </details>
      ))}
    </>
  );
}
function Settings() {
  const p = useOS((s) => s.prefs),
    set = useOS((s) => s.settings);
  return (
    <>
      <h2>Desktop settings</h2>
      <label>
        Theme
        <select
          value={p.theme}
          onChange={(e) => set({ theme: e.target.value })}
        >
          <option value="phosphor">Cobalt Night (Blue / Black)</option>
          <option value="paper">Paper Blue</option>
        </select>
      </label>
      {(
        [
          ["motion", "Motion"],
          ["sounds", "System sounds"],
          ["wall", "Landscape wallpaper"],
          ["time24", "24-hour clock"],
        ] as const
      ).map(([key, title]) => (
        <label key={key}>
          {title}
          <input
            type="checkbox"
            checked={p[key]}
            onChange={(e) => {
              set({ [key]: e.target.checked });
              if(key==="sounds"&&e.target.checked&&!useOS.getState().dnd)systemSound("menu");
            }}
          />
        </label>
      ))}
      <h3>Rename workspaces</h3>
      {p.names.map((n, i) => (
        <label key={i}>
          Workspace {i + 1}
          <input
            key={n}
            defaultValue={n}
            maxLength={20}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            onBlur={(e) => {
              const v = e.target.value.trim() || n;
              e.target.value = v;
              set({ names: p.names.map((old, j) => (i === j ? v : old)) });
            }}
          />
        </label>
      ))}
      <button
        onClick={() => {
          if (confirm("Open safe mode without loading your saved layout?"))
            location.assign("/?safe=1");
        }}
      >
        Open safe mode
      </button>
    </>
  );
}
function Notes() {
  const text = useOS((s) => s.draft);
  const edit = useOS((s) => s.edit);
  const vfs = useOS((s) => s.vfs);
  useOS((s) => s.vfsRev);
  const bumpVfs = useOS((s) => s.bumpVfs);
  const activeNoteId = useOS((s) => s.activeNoteId);
  const openFileInNotes = useOS((s) => s.openFileInNotes);
  const notify = useOS((s) => s.notify);

  const node = activeNoteId !== "scratchpad" ? vfs.get(activeNoteId) : undefined;
  const isVfs = Boolean(node && node.kind === "file");
  const currentText = isVfs && node ? vfs.read(node.id) : text;
  const writableFiles = vfs
    .snapshot()
    .filter((n) => n.kind === "file" && !n.readonly && n.parentId !== "trash");

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0 }}>{isVfs && node ? node.name : "Scratchpad"}</h2>
        <select
          aria-label="Select note"
          value={isVfs && node ? node.id : "scratchpad"}
          onChange={(e) => openFileInNotes(e.target.value)}
        >
          <option value="scratchpad">Scratchpad (Session Draft)</option>
          {writableFiles.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>
      <p>
        {isVfs && node
          ? `${vfs.getPath(node.id)}${node.readonly ? " (read-only)" : " · autosaved to VFS"}`
          : "One local draft · export a copy before clearing browser storage."}
      </p>
      <textarea
        aria-label="Draft"
        rows={10}
        value={currentText}
        readOnly={Boolean(node?.readonly)}
        maxLength={50000}
        onChange={(e) => {
          const val = e.target.value;
          if (isVfs && node && !node.readonly) {
            try {
              vfs.write(node.id, val, node.revision);
              bumpVfs();
            } catch {
              /* ignore revision race */
            }
          } else {
            edit(val);
          }
        }}
      />
      <button
        onClick={() => {
          const a = document.createElement("a");
          a.download = isVfs && node ? node.name : "Note.txt";
          a.href = URL.createObjectURL(
            new Blob([currentText], { type: "text/plain" }),
          );
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          notify("Exported note", a.download, "notes");
        }}
      >
        Export text
      </button>
    </>
  );
}
const Studio = lazy(() => import("./studio"));
export default function App({ id }: { id: Id }) {
  switch (id) {
    case "welcome":
      return (
        <div className="welcome">
          <div className="intro">
            <Computer />
            <div>
              <small>WELCOME TO ARYANOS</small>
              <h1>Aryan Singh</h1>
              <p>
                Computer science student building software across AI, systems
                and the web.
              </p>
            </div>
          </div>
          <div className="actions">
            <button className="primary" onClick={() => openApp("projects")}>
              <FolderOpen />
              Explore projects
              <ArrowRight />
            </button>
            <button onClick={() => openApp("resume")}>
              <FileText />
              View résumé
            </button>
          </div>
          <div className="hint">
            <span>Double-click an icon to open</span>
            <button onClick={() => openApp("help")}>
              Keyboard shortcuts <ArrowUpRight />
            </button>
          </div>
        </div>
      );
    case "about":
      return <Profile />;
    case "resume":
      return (
        <>
          <a href="/resume/">Print-friendly résumé ↗</a>
          <Profile />
          <Projects />
        </>
      );
    case "contact":
      return (
        <>
          <h2>Contact Aryan</h2>
          {Object.entries(links).map(([label, url]) => (
            <a
              className="social"
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
              <ArrowUpRight />
            </a>
          ))}
        </>
      );
    case "projects":
      return <Projects />;
    case "settings":
      return <Settings />;
    case "notes":
      return <Notes />;
    case "home":
      return <HomeApp />;
    case "console":
      return <ConsoleApp />;
    case "studio": return <Suspense fallback={<p>Opening Studio?</p>}><Studio /></Suspense>;
    case "arcade":
      return <ArcadeApp />;
    case "codelab":
      return <CodeLabApp />;
    case "project-lab":
      return <ProjectLabApp />;
    case "calculator":
      return <CalculatorApp />;
    case "monitor":
      return <MonitorApp />;
    case "gallery":
      return <GalleryApp />;
    case "help":
      return (
        <>
          <h2>Phosphor · Quick start</h2>
          <p>
            AryanOS is a desktop simulator in this browser. It has no access to
            your computer’s operating system. Layouts and the scratchpad stay in
            this browser when storage is available.
          </p>
          <p>
            Double-click desktop icons, tap them on touch screens or press
            Enter. Drag a title to a side to snap, or to the top to maximize.
            Use the title icon for more window actions.
          </p>
          <h3>Shortcuts</h3>
          <p>
            Focus a title bar button and use the arrows to move a window, or
            Shift and arrows to resize it.
          </p>
          <p>
            Ctrl + K — Search programs
            <br />
            Alt + Shift + Space — Programs
            <br />
            Alt + Shift + Tab — Overview
            <br />
            Alt + Shift + D — Show desktop
            <br />
            Alt + Shift + 1–4 — Switch workspace
            <br />
            Escape — Cancel drag or dismiss menu
          </p>
          <a href="/portfolio/">Quick portfolio ↗</a>
        </>
      );
  }
}
