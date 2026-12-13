import test from "node:test";
import assert from "node:assert/strict";
import { reduce, bounds, fit, resize, focus, initial, restore } from "./wm.ts";
const area = { width: 1025, height: 608 };
const launch = (s, id) => reduce(s, { type: "open", id, area });
const act = (s, type, id, value) => reduce(s, { type, id, value });
test("singleton, focus, minimize, workspace isolation and close", () => {
  let s = launch(launch(initial(), "projects"), "contact");
  s = launch(s, "projects");
  assert.equal(s.windows.length, 2);
  assert.equal(focus(s), "projects");
  s = act(s, "min", "projects");
  assert.equal(focus(s), "contact");
  s = act(s, "move", "contact", 2);
  assert.equal(focus(s), undefined);
  s = act(s, "space", "", 2);
  assert.equal(focus(s), "contact");
  s = act(s, "close", "contact");
  assert.equal(s.windows.length, 1);
  assert.equal(focus(s), undefined);
});
test("snapping covers odd widths; maximize and restore preserve normal bounds", () => {
  let s = launch(initial(), "projects");
  const w = s.windows[0];
  for (const mode of ["left", "right", "max"]) {
    s = act(s, "mode", "projects", mode);
    const b = bounds(s.windows[0], area);
    assert.equal(b.height, 608);
    assert.equal(b.width, mode === "max" ? 1025 : mode === "left" ? 512 : 513);
    s = act(s, "mode", "projects", "normal");
    assert.deepEqual(bounds(s.windows[0], area), w.rect);
  }
});
test("all eight resize directions stay reachable in 8000 viewport changes", () => {
  for (let i = 1; i <= 1000; i++) {
    const a = { width: ((i * 277) % 2200) + 1, height: ((i * 53) % 1200) + 1 };
    for (const edge of ["e", "w", "s", "n", "nw", "ne", "sw", "se"]) {
      const b = resize(
        fit({ x: 40, y: 40, width: 600, height: 400 }, a),
        edge,
        i % 2 ? i : -i,
        i % 3 ? i : -i,
        a,
      );
      assert(
        b.x >= 0 &&
          b.y >= 0 &&
          b.x + b.width <= a.width &&
          b.y + b.height <= a.height,
      );
      assert(
        b.width >= Math.min(340, a.width) &&
          b.height >= Math.min(240, a.height),
      );
    }
  }
});
test("reject unknown apps, corrupt rectangles, duplicate instances and invalid sessions", () => {
  const s = launch(initial(), "projects");
  assert.deepEqual(restore(JSON.stringify(s)), s);
  for (const raw of [
    "{",
    "null",
    JSON.stringify({ ...s, windows: [...s.windows, ...s.windows] }),
    JSON.stringify(s).replace("projects", "__proto__"),
    JSON.stringify(s).replace('"width":', '"width":-'),
  ])
    assert.equal(restore(raw), null);
});
