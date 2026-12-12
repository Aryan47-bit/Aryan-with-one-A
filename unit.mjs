import test from "node:test";
import assert from "node:assert/strict";
import { models } from "./models.ts";
import {
  piano,
  guitar,
  tuning,
  wire,
  note,
  pitch,
  codes,
  register,
  fluteKeys,
} from "./music.ts";
import { projects } from "./profile.ts";
const { banks, targets } = models();
test("guitar tuning and all 138 fret zones", () => {
  assert.deepEqual(tuning, [40, 45, 50, 55, 59, 64]);
  for (let s = 0; s < 6; s++)
    for (let f = 0; f <= 22; f++) {
      assert.equal(guitar(s, f), tuning[s] + f);
      assert(targets.some((t) => t.userData.id === s * 23 + f));
    }
  assert.equal(note(guitar(5, 22)), "D6");
  assert.equal(wire(12), 0.5);
  assert.throws(() => guitar(0, 23));
});
test("88 keys and equal temperament", () => {
  assert.equal(pitch(69), 440);
  assert.equal(pitch(81), 880);
  assert.equal(piano.filter((n) => note(n).includes("♯")).length, 36);
  assert.deepEqual(
    banks[1].filter((m) => m.userData.id >= 0).map((m) => m.userData.id),
    piano,
  );
});
test("flute has unique register mappings and modeled controls", () => {
  assert.equal(new Set(codes.map((c, i) => register(i) + ":" + c)).size, 37);
  for (const c of codes)
    for (const digit of c)
      assert(banks[3].some((m) => m.name === fluteKeys[parseInt(digit, 16)]));
});
test("finite geometry and case studies", () => {
  for (const m of banks.flat())
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
  assert.equal(new Set(projects.map((p) => p.slug)).size, 6);
});
