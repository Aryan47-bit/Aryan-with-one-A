import { useState } from "react";
import { ArrowUpRight, ArrowRight, FolderOpen, FileText } from "lucide-react";
import { education, sections, projects, links } from "../profile";
import { Computer } from "./art";
import { openApp, useOS } from "./session";
import { HomeApp } from "./home-app";
import { ConsoleApp } from "./console-app";
import { ArcadeApp } from "./arcade-app";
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
          <a href={"/projects/" + p.slug + "/"}>Read case study ↗</a>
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
          <option value="phosphor">Phosphor</option>
          <option value="paper">Paper terminal</option>
        </select>
      </label>
      {(
        [
          ["motion", "Motion"],
          ["wall", "Landscape wallpaper"],
          ["time24", "24-hour clock"],
        ] as const
      ).map(([key, title]) => (
        <label key={key}>
          {title}
          <input
            type="checkbox"
            checked={p[key]}
            onChange={(e) => set({ [key]: e.target.checked })}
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
  const text = useOS((s) => s.draft),
    edit = useOS((s) => s.edit);
  return (
    <>
      <h2>Scratchpad</h2>
      <p>One local draft · export a copy before clearing browser storage.</p>
      <textarea
        aria-label="Draft"
        rows={10}
        value={text}
        maxLength={50000}
        onChange={(e) => edit(e.target.value)}
      />
      <button
        onClick={() => {
          const a = document.createElement("a");
          a.download = "Note.txt";
          a.href = URL.createObjectURL(
            new Blob([text], { type: "text/plain" }),
          );
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }}
      >
        Export text
      </button>
    </>
  );
}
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
    case "arcade":
      return <ArcadeApp />;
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
