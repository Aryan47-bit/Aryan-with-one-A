import test from "node:test";
import assert from "node:assert/strict";
import { VirtualFileSystem, normalizePath } from "./vfs.ts";

test("path normalization rejects traversal and control characters", () => {
  assert.deepEqual(normalizePath("/home/guest/Documents/a.txt"), [
    "home",
    "guest",
    "Documents",
    "a.txt",
  ]);
  assert.deepEqual(normalizePath("Code/../Documents", "/home/guest"), [
    "home",
    "guest",
    "Documents",
  ]);
  assert.throws(() => normalizePath("/../../etc/passwd"), /escapes/);
  assert.throws(() => normalizePath("/home/guest/bad\x00name"), /control/);
});

test("VFS enforces read-only protection, unique names, and revision conflicts", () => {
  const vfs = new VirtualFileSystem();
  const about = vfs.resolvePath("/portfolio/about.md");
  assert.ok(about);
  assert.throws(() => vfs.write(about.id, "hacked", about.revision), /read-only/);
  assert.throws(() => vfs.trash(about.id), /protected/);

  const docs = vfs.resolvePath("/home/guest/Documents");
  assert.ok(docs);
  const file = vfs.create(docs.id, "notes.txt", "file", "v1");
  assert.throws(() => vfs.create(docs.id, "notes.txt", "file", "dup"), /already exists/);

  const updated = vfs.write(file.id, "v2", file.revision);
  assert.equal(updated.revision, 2);
  assert.throws(() => vfs.write(file.id, "v3", 1), /Revision conflict/);
});

test("VFS prevents circular folder moves and handles trash/restore with collisions", () => {
  const vfs = new VirtualFileSystem();
  const docs = vfs.resolvePath("/home/guest/Documents");
  assert.ok(docs);
  const sub = vfs.create(docs.id, "Sub", "dir");
  assert.throws(() => vfs.move(docs.id, sub.id), /descendants/);

  const f1 = vfs.create(docs.id, "draft.md", "file", "first");
  vfs.trash(f1.id);
  assert.equal(vfs.resolvePath("/home/guest/Documents/draft.md"), undefined);
  assert.ok(vfs.resolvePath("/trash/draft.md"));

  // Create a colliding file before restoring
  vfs.create(docs.id, "draft.md", "file", "second");
  const restored = vfs.restore(f1.id);
  assert.match(restored.name, /draft\.md \(restored 1\)/);
  assert.equal(vfs.read(restored.id), "first");
});

test("VFS exportUserBundle round-trips user files", () => {
  const vfs = new VirtualFileSystem();
  const bundle = vfs.exportUserBundle();
  assert.equal(bundle.version, 1);
  assert.ok(bundle.files.some((f) => f.path === "/home/guest/Documents/welcome.md"));
  assert.ok(!bundle.files.some((f) => f.path.startsWith("/portfolio")));
});

test("recursive copy and nested Trash cannot leak into exports", () => {
  const fs = new VirtualFileSystem();
  const folder = fs.create("guest","Folder","dir");
  const child = fs.create(folder.id,"Child","dir");
  fs.create(child.id,"Draft.txt","file","private draft");
  assert.throws(()=>fs.copy(folder.id,child.id), /descendants/);
  fs.trash(folder.id);
  assert(!fs.exportUserBundle().files.some(f=>f.content==="private draft"));
});

test("backup import is atomic and rejects traversal",()=>{
 const fs=new VirtualFileSystem();
 const before=fs.snapshot();
 assert.throws(()=>fs.importUserBundle({version:1,files:[
 {path:"/home/guest/test.txt",content:"test",mime:"text/plain"},
 {path:"/home/guest/../escape.txt",content:"bad",mime:"text/plain"}]}));
 assert.deepEqual(fs.snapshot(),before);
 fs.importUserBundle({version:1,files:[{path:"/home/guest/restored/test.txt",content:"test",mime:"text/plain"}]});
 assert.equal(fs.read(fs.resolvePath("/home/guest/restored/test.txt").id),"test");
});

test("stored files reject cycles, duplicates and broken parents",()=>{
 const fs=new VirtualFileSystem();
 const folder=fs.create("guest","loop","dir");
 const valid=fs.snapshot();
 assert.throws(()=>new VirtualFileSystem([...valid,valid[0]]));
 assert.throws(()=>new VirtualFileSystem(valid.map(n=>n.id===folder.id?{...n,parentId:n.id}:n)));
 assert.throws(()=>new VirtualFileSystem(valid.map(n=>n.id===folder.id?{...n,parentId:"missing"}:n)));
 assert.deepEqual(new VirtualFileSystem(valid).snapshot(),valid);
});
