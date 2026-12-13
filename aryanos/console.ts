import { VirtualFileSystem } from "./vfs.ts";
import { registry, valid, type Id } from "./wm.ts";
import { projects } from "../profile.ts";

export interface ConsoleContext {
  vfs: VirtualFileSystem;
  cwd: string;
  setCwd: (path: string) => void;
  openApp: (id: Id, fileId?: string) => void;
  closeApp?: (id: Id) => void;
  listWindows?: () => Array<{ id: Id; space: number; mode: string; min: boolean }>;
  setTheme: (theme: "phosphor" | "paper") => void;
  setWorkspace: (index: number) => void;
  history: string[];
  clear: () => void;
}

export function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\" && quote !== "'") {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += ch;
  }
  if (escaped || quote) {
    throw new Error("Unterminated quote or escape in command.");
  }
  if (current.length > 0) {
    tokens.push(current);
  }
  return tokens;
}

export function safeCalc(expr: string): number {
  const clean = expr.replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(clean) || clean.length > 100) {
    throw new Error("Invalid expression. Allowed: numbers and + - * / ( )");
  }
  let pos = 0;
  function parseExpr(): number {
    let left = parseTerm();
    while (clean[pos] === "+" || clean[pos] === "-") {
      const op = clean[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }
  function parseTerm(): number {
    let left = parseFactor();
    while (clean[pos] === "*" || clean[pos] === "/") {
      const op = clean[pos++];
      const right = parseFactor();
      if (op === "/" && right === 0) throw new Error("Division by zero.");
      left = op === "*" ? left * right : left / right;
    }
    return left;
  }
  function parseFactor(): number {
    if (clean[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (clean[pos] === "(") {
      pos++;
      const val = parseExpr();
      if (clean[pos++] !== ")") throw new Error("Mismatched parentheses.");
      return val;
    }
    const start = pos;
    while (pos < clean.length && /[0-9.]/.test(clean[pos])) pos++;
    if (start === pos) throw new Error("Unexpected token.");
    const num = Number(clean.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error("Invalid number.");
    return num;
  }
  const result = parseExpr();
  if (pos !== clean.length) throw new Error("Unexpected trailing characters.");
  return result;
}

const FORTUNES = [
  "Simplicity is prerequisite for reliability. — Edsger W. Dijkstra",
  "Make it work, make it right, make it fast. — Kent Beck",
  "Premature optimization is the root of all evil. — Donald Knuth",
  "Aeronautics, systems, and sound: measure before guessing.",
];

export function runCommand(raw: string, ctx: ConsoleContext): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  let args: string[];
  try {
    args = tokenize(trimmed);
  } catch (err) {
    return `Error: ${(err as Error).message}`;
  }
  if (args.length === 0) return "";
  const [cmd, ...rest] = args;

  switch (cmd) {
    case "help":
    case "man":
      return [
        "AryanOS Virtual Console (simulated environment, not a host shell)",
        "Commands: help, man, clear, history, whoami, uname, date, uptime, pwd, ls,",
        "          cd, cat, mkdir, touch, mv, cp, rm, open <app|file>, apps, projects,",
        "          about, resume, contact, game, studio, lab, ps, top, kill <app>,",
        "          theme <phosphor|paper>, workspace <1-4>, echo, calc <expr>, fortune, credits",
      ].join("\n");
    case "uptime":
      return `Session active · ${new Date().toLocaleTimeString()}`;
    case "ps":
    case "top": {
      const wins = ctx.listWindows?.() ?? [];
      if (wins.length === 0) return "No open application windows.";
      return wins
        .map((w) => `${w.id.padEnd(14)} ws=${w.space + 1} ${w.min ? "minimized" : w.mode}`)
        .join("\n");
    }
    case "kill": {
      if (!rest[0] || !valid(rest[0])) return "Usage: kill <app-id>";
      ctx.closeApp?.(rest[0]);
      return `Closed ${registry[rest[0]].title}.`;
    }
    case "game":
      ctx.openApp("arcade");
      return "Opening Arcade...";
    case "studio":
      ctx.openApp("studio");
      return "Opening Studio...";
    case "lab":
      ctx.openApp("project-lab");
      return "Opening Project Lab...";
    case "clear":
      ctx.clear();
      return "";
    case "history":
      return ctx.history.map((h, i) => `${i + 1}  ${h}`).join("\n");
    case "whoami":
      return "guest";
    case "uname":
      return "AryanOS 1.0.0 (Browser/Phosphor Shell — simulated environment)";
    case "date":
      return new Date().toLocaleString();
    case "pwd":
      return ctx.cwd;
    case "ls": {
      const targetPath = rest[0] ?? ctx.cwd;
      const node = ctx.vfs.resolvePath(targetPath, ctx.cwd);
      if (!node) return `ls: cannot access '${targetPath}': No such file or directory`;
      if (node.kind === "file") return node.name;
      return ctx.vfs
        .list(node.id)
        .map((n) => (n.kind === "dir" ? `${n.name}/` : n.name))
        .join("  ");
    }
    case "cd": {
      const target = rest[0] ?? "/home/guest";
      const node = ctx.vfs.resolvePath(target, ctx.cwd);
      if (!node) return `cd: ${target}: No such file or directory`;
      if (node.kind !== "dir") return `cd: ${target}: Not a directory`;
      ctx.setCwd(ctx.vfs.getPath(node.id));
      return "";
    }
    case "cat": {
      if (!rest[0]) return "cat: missing file operand";
      const node = ctx.vfs.resolvePath(rest[0], ctx.cwd);
      if (!node) return `cat: ${rest[0]}: No such file or directory`;
      if (node.kind === "dir") return `cat: ${rest[0]}: Is a directory`;
      return ctx.vfs.read(node.id);
    }
    case "mkdir": {
      if (!rest[0]) return "mkdir: missing operand";
      const parts = rest[0].split("/");
      const name = parts.pop()!;
      const parentPath = parts.join("/") || ctx.cwd;
      const parent = ctx.vfs.resolvePath(
        rest[0].startsWith("/") && parts.length === 0 ? "/" : parentPath,
        ctx.cwd,
      );
      if (!parent || parent.kind !== "dir") return `mkdir: cannot create '${rest[0]}'`;
      try {
        ctx.vfs.create(parent.id, name, "dir");
        return "";
      } catch (e) {
        return `mkdir: ${(e as Error).message}`;
      }
    }
    case "touch": {
      if (!rest[0]) return "touch: missing file operand";
      const existing = ctx.vfs.resolvePath(rest[0], ctx.cwd);
      if (existing) return "";
      const parts = rest[0].split("/");
      const name = parts.pop()!;
      const parentPath = parts.join("/") || ctx.cwd;
      const parent = ctx.vfs.resolvePath(
        rest[0].startsWith("/") && parts.length === 0 ? "/" : parentPath,
        ctx.cwd,
      );
      if (!parent || parent.kind !== "dir") return `touch: cannot create '${rest[0]}'`;
      try {
        ctx.vfs.create(parent.id, name, "file", "", "text/plain");
        return "";
      } catch (e) {
        return `touch: ${(e as Error).message}`;
      }
    }
    case "rm": {
      if (!rest[0]) return "rm: missing operand";
      const node = ctx.vfs.resolvePath(rest[0], ctx.cwd);
      if (!node) return `rm: cannot remove '${rest[0]}': No such file or directory`;
      try {
        ctx.vfs.trash(node.id);
        return `Moved '${node.name}' to /trash`;
      } catch (e) {
        return `rm: ${(e as Error).message}`;
      }
    }
    case "mv":
    case "cp": {
      if (rest.length < 2) return `${cmd}: missing file operand`;
      const src = ctx.vfs.resolvePath(rest[0], ctx.cwd);
      if (!src) return `${cmd}: cannot stat '${rest[0]}': No such file or directory`;
      const dst = ctx.vfs.resolvePath(rest[1], ctx.cwd);
      try {
        if (dst && dst.kind === "dir") {
          if (cmd === "mv") ctx.vfs.move(src.id, dst.id);
          else ctx.vfs.copy(src.id, dst.id);
        } else {
          const parts = rest[1].split("/");
          const newName = parts.pop()!;
          const parentPath = parts.join("/") || ctx.cwd;
          const parent = ctx.vfs.resolvePath(
            rest[1].startsWith("/") && parts.length === 0 ? "/" : parentPath,
            ctx.cwd,
          );
          if (!parent || parent.kind !== "dir") return `${cmd}: invalid destination`;
          if (cmd === "mv") ctx.vfs.move(src.id, parent.id, newName);
          else ctx.vfs.copy(src.id, parent.id, newName);
        }
        return "";
      } catch (e) {
        return `${cmd}: ${(e as Error).message}`;
      }
    }
    case "apps":
      return Object.entries(registry)
        .map(([id, info]) => `${id.padEnd(12)} ${info.title}`)
        .join("\n");
    case "projects":
      return projects.map((p) => `${p.slug.padEnd(16)} ${p.title}`).join("\n");
    case "about":
    case "resume":
    case "contact":
      ctx.openApp(cmd);
      return `Opening ${registry[cmd].title}...`;
    case "open": {
      if (!rest[0]) return "open: specify an app id or file path";
      if (valid(rest[0])) {
        ctx.openApp(rest[0]);
        return `Opening ${registry[rest[0]].title}...`;
      }
      const node = ctx.vfs.resolvePath(rest[0], ctx.cwd);
      if (node && node.kind === "file") {
        ctx.openApp("notes", node.id);
        return `Opening ${node.name} in Notes...`;
      }
      return `open: '${rest[0]}' not found. Try 'apps' or 'ls'.`;
    }
    case "theme":
      if (rest[0] === "phosphor" || rest[0] === "paper") {
        ctx.setTheme(rest[0]);
        return `Theme set to ${rest[0]}.`;
      }
      return "Usage: theme <phosphor|paper>";
    case "workspace": {
      const n = Number(rest[0]);
      if (Number.isInteger(n) && n >= 1 && n <= 4) {
        ctx.setWorkspace(n - 1);
        return `Switched to workspace ${n}.`;
      }
      return "Usage: workspace <1-4>";
    }
    case "echo":
      return rest.join(" ");
    case "calc":
      if (rest.length === 0) return "Usage: calc <expression>";
      try {
        return String(safeCalc(rest.join(" ")));
      } catch (e) {
        return `calc: ${(e as Error).message}`;
      }
    case "fortune":
      return FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    case "credits":
      return "AryanOS 1.0.0 — Built with React, TypeScript, Vite, Zustand, Lucide, Space Grotesk, JetBrains Mono.";
    default:
      return `${cmd}: command not found. Type 'help' for available commands.`;
  }
}
