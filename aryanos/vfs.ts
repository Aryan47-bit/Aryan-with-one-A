import { projects, education, bio, links } from "../profile.ts";

export interface VfsNode {
  id: string;
  parentId: string | null;
  name: string;
  kind: "file" | "dir";
  mime?: string;
  content?: string;
  bytes: number;
  createdAt: number;
  updatedAt: number;
  readonly: boolean;
  revision: number;
  trashOriginalParentId?: string | null;
  trashOriginalName?: string;
}

export const VFS_LIMITS = {
  maxFileBytes: 10 * 1024 * 1024, // 10 MB
  maxTotalBytes: 50 * 1024 * 1024, // 50 MB
  maxImportFiles: 100,
};

export function validateName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed || trimmed === "." || trimmed === "..") {
    throw new Error("Invalid file or folder name.");
  }
  if (trimmed.includes("/") || trimmed.includes("\\")) {
    throw new Error("Name cannot contain slashes.");
  }
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code < 32 || code === 127) {
      throw new Error("Name contains invalid control characters.");
    }
  }
  return trimmed;
}

export function normalizePath(path: string, cwd = "/home/guest"): string[] {
  const raw = path.startsWith("/") ? path : `${cwd}/${path}`;
  const parts = raw.split("/").filter((p) => p.length > 0 && p !== ".");
  const out: string[] = [];
  for (const part of parts) {
    if (part === "..") {
      if (out.length === 0) {
        throw new Error("Path escapes virtual root.");
      }
      out.pop();
    } else {
      out.push(validateName(part));
    }
  }
  return out;
}

function byteLength(str: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str).length;
  }
  return str.length;
}

export class VirtualFileSystem {
  private nodes = new Map<string, VfsNode>();
  private nextId = 1;
  private onPersist?: (nodes: VfsNode[]) => void;

  constructor(initialNodes?: VfsNode[], onPersist?: (nodes: VfsNode[]) => void) {
    this.onPersist = onPersist;
    if (initialNodes && initialNodes.length > 0) {
      const ids = new Set<string>();
      const siblings = new Set<string>();
      let bytes = 0;
      for (const node of initialNodes) {
        if (!node || typeof node.id !== "string" || ids.has(node.id) ||
            !["file","dir"].includes(node.kind) || typeof node.readonly !== "boolean" ||
            !Number.isInteger(node.revision) || node.revision < 1 ||
            !Number.isFinite(node.bytes) || node.bytes < 0) throw new Error("Invalid filesystem snapshot.");
        if (node.id !== "root") validateName(node.name);
        const key = JSON.stringify([node.parentId,node.name]);
        if (siblings.has(key)) throw new Error("Duplicate sibling name.");
        siblings.add(key); ids.add(node.id);
        if (node.kind === "file") {
          if (typeof node.content !== "string" || byteLength(node.content) !== node.bytes ||
              node.bytes > VFS_LIMITS.maxFileBytes) throw new Error("Invalid stored file.");
          if (!node.readonly) bytes += node.bytes;
        }
      }
      if (bytes > VFS_LIMITS.maxTotalBytes) throw new Error("Stored files exceed quota.");
      const byId = new Map(initialNodes.map(node => [node.id,node]));
      if (byId.get("root")?.parentId !== null) throw new Error("Missing virtual root.");
      for (const node of initialNodes) {
        const visited = new Set<string>();
        let current: VfsNode | undefined = node;
        while (current && current.id !== "root") {
          if (visited.has(current.id)) throw new Error("Circular filesystem.");
          visited.add(current.id);
          const parent: VfsNode | undefined = byId.get(current.parentId!);
          if (!parent || parent.kind !== "dir") throw new Error("Missing parent directory.");
          current = parent;
        }
      }
      for (const n of initialNodes) {
        this.nodes.set(n.id, { ...n });
        const num = Number(n.id.replace("n_", ""));
        if (Number.isFinite(num) && num >= this.nextId) {
          this.nextId = num + 1;
        }
      }
    } else {
      this.seed();
    }
  }

  private genId(): string {
    return `n_${this.nextId++}`;
  }

  private persist() {
    this.onPersist?.(this.snapshot());
  }

  snapshot(): VfsNode[] {
    return Array.from(this.nodes.values()).map((n) => ({ ...n }));
  }

  private addSeedDir(
    id: string,
    parentId: string | null,
    name: string,
    readonly: boolean,
  ): VfsNode {
    const now = Date.now();
    const node: VfsNode = {
      id,
      parentId,
      name,
      kind: "dir",
      bytes: 0,
      createdAt: now,
      updatedAt: now,
      readonly,
      revision: 1,
    };
    this.nodes.set(id, node);
    return node;
  }

  private addSeedFile(
    id: string,
    parentId: string,
    name: string,
    content: string,
    mime: string,
    readonly: boolean,
  ): VfsNode {
    const now = Date.now();
    const node: VfsNode = {
      id,
      parentId,
      name,
      kind: "file",
      mime,
      content,
      bytes: byteLength(content),
      createdAt: now,
      updatedAt: now,
      readonly,
      revision: 1,
    };
    this.nodes.set(id, node);
    return node;
  }

  seed() {
    this.nodes.clear();
    this.addSeedDir("root", null, "/", true);
    this.addSeedDir("system", "root", "system", true);
    this.addSeedFile(
      "sys_info",
      "system",
      "os-release.txt",
      "NAME=AryanOS\nVERSION=1.0.0\nSHELL=Phosphor\nNOTE=Browser-based desktop simulator. Not a host OS.\n",
      "text/plain",
      true,
    );
    this.addSeedDir("portfolio", "root", "portfolio", true);
    this.addSeedFile(
      "port_about",
      "portfolio",
      "about.md",
      `# Aryan Singh\n\n${bio}\n\n## Education\n${education}\n\n## Links\n${Object.entries(
        links,
      )
        .map(([k, v]) => `- ${k}: ${v}`)
        .join("\n")}\n`,
      "text/markdown",
      true,
    );
    for (const p of projects) {
      this.addSeedFile(
        `port_${p.slug}`,
        "portfolio",
        `${p.slug}.md`,
        `# ${p.title}\n\n**Role:** ${p.role}\n**Stack:** ${p.stack.replace("C++20", "C++")}\n\n## Problem\n${p.problem}\n\n## Summary\n${p.body}\n\n## Evidence\n${p.evidence}\n`,
        "text/markdown",
        true,
      );
    }

    this.addSeedDir("home", "root", "home", true);
    this.addSeedDir("guest", "home", "guest", false);
    this.addSeedDir("desktop", "guest", "Desktop", false);
    this.addSeedDir("documents", "guest", "Documents", false);
    this.addSeedDir("code", "guest", "Code", false);
    this.addSeedDir("music", "guest", "Music", false);
    this.addSeedDir("gamesaves", "guest", "GameSaves", false);
    this.addSeedDir("downloads", "guest", "Downloads", false);
    this.addSeedDir("trash", "root", "trash", false);

    this.addSeedFile(
      "welcome_note",
      "documents",
      "welcome.md",
      "# Welcome to AryanOS\n\nThis is your local virtual filesystem.\nFiles saved here persist in your browser.\n",
      "text/markdown",
      false,
    );
    this.addSeedFile(
      "hello_py",
      "code",
      "hello.py",
      'print("Hello from AryanOS!")\n',
      "text/x-python",
      false,
    );
    this.addSeedFile(
      "hello_cpp",
      "code",
      "hello.cpp",
      '#include <iostream>\n\nint main() {\n    std::cout << "Hello from AryanOS!" << std::endl;\n    return 0;\n}\n',
      "text/x-c++src",
      false,
    );
  }

  get(id: string): VfsNode | undefined {
    const n = this.nodes.get(id);
    return n ? { ...n } : undefined;
  }

  getPath(id: string): string {
    const parts: string[] = [];
    let curr = this.nodes.get(id);
    while (curr && curr.parentId !== null) {
      parts.unshift(curr.name);
      curr = this.nodes.get(curr.parentId);
    }
    return "/" + parts.join("/");
  }

  resolvePath(path: string, cwd = "/home/guest"): VfsNode | undefined {
    const parts = normalizePath(path, cwd);
    let curr = this.nodes.get("root");
    for (const part of parts) {
      if (!curr || curr.kind !== "dir") return undefined;
      const children = this.list(curr.id);
      curr = children.find((c) => c.name === part);
      if (!curr) return undefined;
    }
    return curr ? { ...curr } : undefined;
  }

  list(dirId: string): VfsNode[] {
    const dir = this.nodes.get(dirId);
    if (!dir || dir.kind !== "dir") {
      throw new Error("Not a directory.");
    }
    const out: VfsNode[] = [];
    for (const n of this.nodes.values()) {
      if (n.parentId === dirId) out.push({ ...n });
    }
    return out.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "dir" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  totalWritableBytes(): number {
    let total = 0;
    for (const n of this.nodes.values()) {
      if (!n.readonly && n.kind === "file") {
        total += n.bytes;
      }
    }
    return total;
  }

  read(id: string): string {
    const node = this.nodes.get(id);
    if (!node || node.kind !== "file") {
      throw new Error("File not found.");
    }
    return node.content ?? "";
  }

  write(id: string, content: string, expectedRevision: number): VfsNode {
    const node = this.nodes.get(id);
    if (!node || node.kind !== "file") {
      throw new Error("File not found.");
    }
    if (node.readonly) {
      throw new Error("Cannot modify read-only file.");
    }
    if (node.revision !== expectedRevision) {
      throw new Error("Revision conflict: file was modified elsewhere.");
    }
    const bytes = byteLength(content);
    if (bytes > VFS_LIMITS.maxFileBytes) {
      throw new Error("File exceeds maximum allowed size (10 MB).");
    }
    const delta = bytes - node.bytes;
    if (this.totalWritableBytes() + delta > VFS_LIMITS.maxTotalBytes) {
      throw new Error("Virtual disk quota exceeded (50 MB).");
    }
    const updated: VfsNode = {
      ...node,
      content,
      bytes,
      updatedAt: Date.now(),
      revision: node.revision + 1,
    };
    this.nodes.set(id, updated);
    this.persist();
    return { ...updated };
  }

  create(
    parentId: string,
    name: string,
    kind: "file" | "dir",
    content = "",
    mime = "text/plain",
  ): VfsNode {
    const parent = this.nodes.get(parentId);
    if (!parent || parent.kind !== "dir") {
      throw new Error("Parent directory not found.");
    }
    if (parent.readonly && parent.id !== "root") {
      throw new Error("Cannot create items in a read-only directory.");
    }
    if (parent.id === "root") {
      throw new Error("Cannot create items in root.");
    }
    const cleanName = validateName(name);
    const siblings = this.list(parentId);
    if (siblings.some((s) => s.name === cleanName)) {
      throw new Error(`An item named "${cleanName}" already exists.`);
    }
    const bytes = kind === "file" ? byteLength(content) : 0;
    if (bytes > VFS_LIMITS.maxFileBytes) {
      throw new Error("File exceeds maximum allowed size (10 MB).");
    }
    if (this.totalWritableBytes() + bytes > VFS_LIMITS.maxTotalBytes) {
      throw new Error("Virtual disk quota exceeded (50 MB).");
    }
    const now = Date.now();
    const node: VfsNode = {
      id: this.genId(),
      parentId,
      name: cleanName,
      kind,
      mime: kind === "file" ? mime : undefined,
      content: kind === "file" ? content : undefined,
      bytes,
      createdAt: now,
      updatedAt: now,
      readonly: false,
      revision: 1,
    };
    this.nodes.set(node.id, node);
    this.persist();
    return { ...node };
  }

  private isDescendant(ancestorId: string, candidateId: string): boolean {
    let curr = this.nodes.get(candidateId);
    while (curr) {
      if (curr.id === ancestorId) return true;
      curr = curr.parentId ? this.nodes.get(curr.parentId) : undefined;
    }
    return false;
  }

  move(id: string, targetParentId: string, newName?: string): VfsNode {
    const node = this.nodes.get(id);
    if (!node) throw new Error("Item not found.");
    if (node.readonly || id === "guest" || id === "trash") throw new Error("Cannot move read-only item.");
    const target = this.nodes.get(targetParentId);
    if (!target || target.kind !== "dir") {
      throw new Error("Target directory not found.");
    }
    if (target.readonly) {
      throw new Error("Cannot move into a read-only directory.");
    }
    if (node.kind === "dir" && this.isDescendant(node.id, targetParentId)) {
      throw new Error("Cannot move a folder into itself or its descendants.");
    }
    const finalName = newName !== undefined ? validateName(newName) : node.name;
    const siblings = this.list(targetParentId);
    if (siblings.some((s) => s.name === finalName && s.id !== node.id)) {
      throw new Error(`An item named "${finalName}" already exists.`);
    }
    const updated: VfsNode = {
      ...node,
      parentId: targetParentId,
      name: finalName,
      updatedAt: Date.now(),
      revision: node.revision + 1,
    };
    this.nodes.set(id, updated);
    this.persist();
    return { ...updated };
  }

  copy(id: string, targetParentId: string, newName?: string): VfsNode {
    const node = this.nodes.get(id);
    if (!node) throw new Error("Item not found.");
    const target = this.nodes.get(targetParentId);
    if (!target || target.kind !== "dir" || target.readonly) {
      throw new Error("Target directory is not writable.");
    }
    if (node.kind === "dir" && this.isDescendant(id, targetParentId)) throw new Error("Cannot copy a folder into itself or its descendants.");
    const baseName = newName ? validateName(newName) : node.name;
    const siblings = this.list(targetParentId);
    let candidate = baseName;
    let idx = 1;
    while (siblings.some((s) => s.name === candidate)) {
      candidate = `${baseName} (${idx++})`;
    }
    if (node.kind === "file") {
      return this.create(
        targetParentId,
        candidate,
        "file",
        node.content ?? "",
        node.mime ?? "text/plain",
      );
    }
    const newDir = this.create(targetParentId, candidate, "dir");
    for (const child of this.list(node.id)) {
      this.copy(child.id, newDir.id);
    }
    return newDir;
  }

  trash(id: string): VfsNode {
    const node = this.nodes.get(id);
    if (!node) throw new Error("Item not found.");
    if (node.readonly || node.id === "guest" || node.id === "trash") {
      throw new Error("Cannot delete protected system item.");
    }
    if (node.parentId === "trash") {
      throw new Error("Item is already in Trash.");
    }
    const trashSiblings = this.list("trash");
    let trashName = node.name;
    let idx = 1;
    while (trashSiblings.some((s) => s.name === trashName)) {
      trashName = `${node.name} (${idx++})`;
    }
    const updated: VfsNode = {
      ...node,
      parentId: "trash",
      name: trashName,
      trashOriginalParentId: node.parentId,
      trashOriginalName: node.name,
      updatedAt: Date.now(),
      revision: node.revision + 1,
    };
    this.nodes.set(id, updated);
    this.persist();
    return { ...updated };
  }

  restore(id: string): VfsNode {
    const node = this.nodes.get(id);
    if (!node || node.parentId !== "trash") {
      throw new Error("Item is not in Trash.");
    }
    const origParentId =
      node.trashOriginalParentId && this.nodes.has(node.trashOriginalParentId)
        ? node.trashOriginalParentId
        : "guest";
    const origName = node.trashOriginalName ?? node.name;
    const siblings = this.list(origParentId);
    let finalName = origName;
    let idx = 1;
    while (siblings.some((s) => s.name === finalName)) {
      finalName = `${origName} (restored ${idx++})`;
    }
    const updated: VfsNode = {
      ...node,
      parentId: origParentId,
      name: finalName,
      trashOriginalParentId: undefined,
      trashOriginalName: undefined,
      updatedAt: Date.now(),
      revision: node.revision + 1,
    };
    this.nodes.set(id, updated);
    this.persist();
    return { ...updated };
  }

  removePermanent(id: string) {
    const node = this.nodes.get(id);
    if (!node) throw new Error("Item not found.");
    if (node.readonly || node.id === "guest" || node.id === "trash") {
      throw new Error("Cannot permanently delete protected item.");
    }
    if (node.kind === "dir") {
      for (const child of this.list(node.id)) {
        this.removePermanent(child.id);
      }
    }
    this.nodes.delete(id);
    this.persist();
  }

  exportUserBundle(): {
    version: 1;
    exportedAt: number;
    files: Array<{ path: string; content: string; mime: string }>;
  } {
    const files: Array<{ path: string; content: string; mime: string }> = [];
    for (const n of this.nodes.values()) {
      if (!n.readonly && n.kind === "file" && !this.isDescendant("trash", n.id)) {
        files.push({
          path: this.getPath(n.id),
          content: n.content ?? "",
          mime: n.mime ?? "text/plain",
        });
      }
    }
    return { version: 1, exportedAt: Date.now(), files };
  }

  importUserBundle(value: unknown): number {
    if (!value || typeof value !== "object") throw new Error("Invalid backup.");
    const bundle = value as { version?: unknown; files?: unknown };
    if (bundle.version !== 1 || !Array.isArray(bundle.files) || bundle.files.length > VFS_LIMITS.maxImportFiles) throw new Error("Unsupported backup or too many files.");
    const staged = new VirtualFileSystem(this.snapshot());
    for (const entry of bundle.files) {
      if (!entry || typeof entry.path !== "string" || typeof entry.content !== "string" || typeof entry.mime !== "string") throw new Error("Invalid file entry.");
      if (!entry.path.startsWith("/home/guest/")) throw new Error("Backup path must be inside Home.");
      const parts = entry.path.slice("/home/guest/".length).split("/").map(validateName);
      let parent = staged.resolvePath("/home/guest")!;
      for (const part of parts.slice(0,-1)) {
        const found = staged.list(parent.id).find(node => node.name === part);
        if (found && found.kind !== "dir") throw new Error("Folder conflicts with a file.");
        parent = found ?? staged.create(parent.id,part,"dir");
      }
      staged.create(parent.id,parts.at(-1)!,"file",entry.content,entry.mime);
    }
    this.nodes = staged.nodes;
    this.nextId = staged.nextId;
    this.persist();
    return bundle.files.length;
  }
}
