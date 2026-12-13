import test from "node:test";
import assert from "node:assert/strict";
import { VirtualFileSystem } from "./vfs.ts";
import { runCommand, tokenize, safeCalc } from "./console.ts";

test("tokenizer handles quotes and escapes", () => {
  assert.deepEqual(tokenize('echo "hello world" \'foo bar\''), [
    "echo",
    "hello world",
    "foo bar",
  ]);
  assert.throws(() => tokenize('echo "unterminated'), /Unterminated/);
});

test("safeCalc evaluates arithmetic without eval", () => {
  assert.equal(safeCalc("2 + 3 * (4 - 1)"), 11);
  assert.throws(() => safeCalc("1 / 0"), /Division by zero/);
  assert.throws(() => safeCalc("process.exit()"), /Invalid expression/);
});

test("console commands interact with VFS and app launcher", () => {
  const vfs = new VirtualFileSystem();
  let cwd = "/home/guest";
  const opened = [];
  const ctx = {
    vfs,
    get cwd() {
      return cwd;
    },
    setCwd: (p) => {
      cwd = p;
    },
    openApp: (id) => opened.push(id),
    setTheme: () => {},
    setWorkspace: () => {},
    history: [],
    clear: () => {},
  };

  assert.match(runCommand("pwd", ctx), /\/home\/guest/);
  runCommand("cd Documents", ctx);
  assert.equal(cwd, "/home/guest/Documents");
  assert.match(runCommand("ls", ctx), /welcome\.md/);
  runCommand("mkdir testdir", ctx);
  assert.ok(vfs.resolvePath("/home/guest/Documents/testdir"));
  runCommand("open about", ctx);
  assert.deepEqual(opened, ["about"]);
  assert.match(runCommand("unknowncmd", ctx), /command not found/);
});
