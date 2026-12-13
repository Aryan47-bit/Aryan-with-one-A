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
  drums,
  harmonicaMidi,
  resolveFluteFingering,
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
test("drums have 12 articulations and flute fingering resolver works", () => {
  assert.equal(drums.length, 12);
  for (let i = 0; i < 12; i++) {
    assert(banks[2].some((m) => m.userData.id === i));
  }
  // C4 = index 0 -> code "0123567a" in register 0
  assert.equal(resolveFluteFingering(new Set([0, 1, 2, 3, 5, 6, 7, 10]), 0), 60);
  // Unsupported combination returns null
  assert.equal(resolveFluteFingering(new Set([0, 4, 9, 12]), 0), null);
});
test("10-hole C Richter harmonica maps 20 blow/draw pitches and hole 7 reversal", () => {
  for (let h = 1; h <= 10; h++) {
    assert(banks[4].some((m) => m.userData.id === h - 1));
    assert(banks[4].some((m) => m.userData.id === 10 + h - 1));
  }
  assert.equal(harmonicaMidi(1, "blow"), 60);
  assert.equal(harmonicaMidi(2, "draw"), 67);
  assert.equal(harmonicaMidi(3, "blow"), 67);
  assert.ok(harmonicaMidi(7, "draw") < harmonicaMidi(7, "blow"));
  assert.equal(harmonicaMidi(10, "blow"), 96);
  assert.throws(() => harmonicaMidi(11, "blow"));
});
