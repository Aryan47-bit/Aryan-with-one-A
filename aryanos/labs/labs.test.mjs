import test from "node:test";
import assert from "node:assert/strict";
import {
  createDeterministicDemoWeights,
  forward784,
  initialToyNet,
  softmax,
  trainToyStep,
} from "./neural-network.ts";
import { flatHashProbeTrace, PYSTL_BENCHMARKS } from "./pystl.ts";
import { evaluateClaim, SYNTHETIC_CASES } from "./freshgate.ts";
import { evaluateFogAlerts, generateSyntheticFogTrace } from "./fog.ts";
import {
  checkoutCommit,
  commitStaged,
  editWorkingFile,
  initialToyVcs,
  redoWorking,
  stageAll,
  undoWorking,
} from "./vcs.ts";

test("Neural Network 784-128-10 forward pass validates shapes and softmax sums to 1", () => {
  const weights = createDeterministicDemoWeights(42);
  const x = new Float32Array(784);
  x[100] = 1;
  const out = forward784(x, weights);
  assert.equal(out.hidden.length, 128);
  assert.equal(out.probs.length, 10);
  const sum = out.probs.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-5);
  assert.throws(() => softmax(new Float32Array([NaN, 1])), /Non-finite/);

  // Backprop sandbox reduces loss over training steps
  let net = initialToyNet();
  for (let i = 0; i < 15; i++) net = trainToyStep(net, 0.3);
  assert.ok(net.lossHistory[net.lossHistory.length - 1] < net.lossHistory[0]);
});

test("pystl probe trace handles collisions and preserves documented benchmark table", () => {
  const trace = flatHashProbeTrace([1, 12, 23], 11);
  assert.equal(trace[0].finalSlot, 1);
  assert.equal(trace[1].finalSlot, 2); // collided with 1
  assert.equal(trace[2].finalSlot, 3); // collided with 1 and 2
  assert.equal(PYSTL_BENCHMARKS.length, 3);
});

test("FreshGate evaluates supported, contradicted, and stale synthetic claims deterministically", () => {
  const policy = { maxAgeDays: 30, minConfidence: 0.7 };
  assert.equal(evaluateClaim(SYNTHETIC_CASES[0], policy).verdict, "Supported");
  assert.equal(evaluateClaim(SYNTHETIC_CASES[1], policy).verdict, "Contradicted");
  assert.equal(evaluateClaim(SYNTHETIC_CASES[2], policy).verdict, "Stale / Insufficient");
});

test("FoG wearable simulation filters isolated false spikes with smoothing", () => {
  const trace = generateSyntheticFogTrace();
  const res = evaluateFogAlerts(trace, 0.65, true);
  assert.equal(res.rawAlerts[15], true); // isolated spike
  assert.equal(res.filteredAlerts[15], false); // smoothed out
  assert.equal(res.filteredAlerts[40], true); // sustained FoG segment retained
});

test("Local VCS deduplicates blobs, restores checkouts, and invalidates redo after edit", () => {
  let vcs = initialToyVcs();
  const initId = vcs.headCommitId;
  const initBlobCount = Object.keys(vcs.blobs).length;

  // Identical content deduplicates
  vcs = editWorkingFile(vcs, "copy.c", vcs.working["main.c"]);
  vcs = stageAll(vcs);
  assert.equal(Object.keys(vcs.blobs).length, initBlobCount);

  // Undo / redo + redo invalidation on new edit
  vcs = undoWorking(vcs);
  assert.equal(vcs.working["copy.c"], undefined);
  vcs = redoWorking(vcs);
  assert.ok(vcs.working["copy.c"] !== undefined);
  vcs = editWorkingFile(vcs, "main.c", "// changed\n");
  assert.equal(vcs.redoStack.length, 0);

  // Commit and checkout initial
  vcs = stageAll(vcs);
  vcs = commitStaged(vcs, "Second");
  vcs = checkoutCommit(vcs, initId);
  assert.equal(vcs.working["copy.c"], undefined);
});
