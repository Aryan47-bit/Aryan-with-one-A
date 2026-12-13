import { useState } from "react";
import { Folder, FileText, Trash2, RotateCcw, Plus, FolderPlus, Download } from "lucide-react";
import { openApp, useOS } from "./session";

const PLACES = [
  { label: "Home", path: "/home/guest" },
  { label: "Documents", path: "/home/guest/Documents" },
  { label: "Code", path: "/home/guest/Code" },
  { label: "Portfolio", path: "/portfolio" },
  { label: "System", path: "/system" },
  { label: "Trash", path: "/trash" },
];

export function HomeApp() {
  const vfs = useOS((s) => s.vfs);
  useOS((s) => s.vfsRev);
  const bumpVfs = useOS((s) => s.bumpVfs);
  const openFileInNotes = useOS((s) => s.openFileInNotes);
  const notify = useOS((s) => s.notify);

  const [dirPath, setDirPath] = useState("/home/guest");
  const [error, setError] = useState("");
  const currentDir = vfs.resolvePath(dirPath) ?? vfs.resolvePath("/home/guest")!;
  const items = currentDir.kind === "dir" ? vfs.list(currentDir.id) : [];

  function handleNewFile() {
    const name = prompt("New file name (e.g. note.md):");
    if (!name) return;
    try {
      setError("");
      const created = vfs.create(currentDir.id, name, "file", "", "text/plain");
      bumpVfs();
      notify("File created", `${created.name} in ${dirPath}`, "home");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function handleNewFolder() {
    const name = prompt("New folder name:");
    if (!name) return;
    try {
      setError("");
      vfs.create(currentDir.id, name, "dir");
      bumpVfs();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function handleExport() {
    const bundle = vfs.exportUserBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aryanos-files.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Export complete", `${bundle.files.length} user files exported.`, "home");
  }

  return (
    <>
    <label>Import backup<input type="file" accept=".json,application/json" onChange={async event=>{
      const file=event.target.files?.[0];event.target.value="";
      if(!file)return;
      try{
        if(file.size>10*1024*1024)throw new Error("Backup exceeds 10 MB.");
        const count=vfs.importUserBundle(JSON.parse(await file.text()));
        bumpVfs();setError("");notify("Import complete",count+" files restored.","home");
      }catch(error){setError((error as Error).message)}
    }}/></label>
    <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: "12px", minHeight: "340px" }}>
      <aside aria-label="Locations" style={{ borderRight: "1px solid var(--border)", paddingRight: "10px", display: "flex", flexDirection: "column", gap: "4px" }}>
        {PLACES.map((p) => (
          <button
            key={p.path}
            onClick={() => {
              setError("");
              setDirPath(p.path);
            }}
            style={{
              textAlign: "left",
              padding: "6px 8px",
              borderRadius: "4px",
              background: dirPath === p.path ? "var(--surface2)" : "transparent",
              color: dirPath === p.path ? "var(--accent)" : "var(--text)",
              border: "none",
              cursor: "pointer",
            }}
          >
            {p.label}
          </button>
        ))}
        <hr style={{ borderColor: "var(--border)", width: "100%", margin: "8px 0" }} />
        <button onClick={handleExport} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 8px", fontSize: "12px" }}>
          <Download size={14} aria-hidden /> Export JSON
        </button>
      </aside>

      <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
          <code style={{ fontSize: "13px", color: "var(--amber)" }}>{dirPath}</code>
          {!currentDir.readonly && dirPath !== "/trash" && (
            <div style={{ display: "flex", gap: "6px" }}>
              <button onClick={handleNewFile} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <Plus size={14} aria-hidden /> File
              </button>
              <button onClick={handleNewFolder} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <FolderPlus size={14} aria-hidden /> Folder
              </button>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" style={{ color: "var(--error)", margin: 0, fontSize: "13px" }}>
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: "14px" }}>This folder is empty.</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
            {items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "6px 8px",
                  borderRadius: "4px",
                  border: "1px solid var(--border)",
                }}
              >
                <button
                  onClick={() => {
                    setError("");
                    if (item.kind === "dir") {
                      setDirPath(vfs.getPath(item.id));
                    } else if (/\.(py|cpp|h)$/i.test(item.name)) {
                      openApp("codelab");
                    } else if (/\.arysong\.json$/i.test(item.name)) {
                      openApp("studio");
                    } else {
                      openFileInNotes(item.id);
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "transparent",
                    border: "none",
                    color: "var(--text)",
                    cursor: "pointer",
                    textAlign: "left",
                    flex: 1,
                  }}
                >
                  {item.kind === "dir" ? <Folder size={16} aria-hidden /> : <FileText size={16} aria-hidden />}
                  <span>{item.name}</span>
                  {item.readonly && (
                    <small style={{ color: "var(--muted)", fontSize: "11px" }}>read-only</small>
                  )}
                </button>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <small style={{ color: "var(--muted)", fontSize: "12px" }}>
                    {item.kind === "file" ? `${item.bytes} B` : "dir"}
                  </small>
                  {!item.readonly && dirPath !== "/trash" && item.id !== "guest" && (
                    <button
                      aria-label={`Move ${item.name} to trash`}
                      onClick={() => {
                        try {
                          vfs.trash(item.id);
                          bumpVfs();
                        } catch (e) {
                          setError((e as Error).message);
                        }
                      }}
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  )}
                  {dirPath === "/trash" && (
                    <button
                      aria-label={`Restore ${item.name}`}
                      onClick={() => {
                        try {
                          vfs.restore(item.id);
                          bumpVfs();
                        } catch (e) {
                          setError((e as Error).message);
                        }
                      }}
                    >
                      <RotateCcw size={14} aria-hidden />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div></>
  );
}
