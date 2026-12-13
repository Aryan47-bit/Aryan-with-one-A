import test from "node:test";
import assert from "node:assert/strict";
import {
  dijkstraShortestPaths,
  traceBinarySearch,
  traceBubbleSort,
  traceInsertionSort,
} from "./algorithms.ts";

test("sorting algorithms produce sorted final state and comparison counts", () => {
  const b = traceBubbleSort([5, 1, 4, 2, 8]);
  assert.deepEqual(b[b.length - 1].array, [1, 2, 4, 5, 8]);
  assert.ok(b[b.length - 1].comparisons > 0);

  const ins = traceInsertionSort([9, 3, 7, 1]);
  assert.deepEqual(ins[ins.length - 1].array, [1, 3, 7, 9]);
});

test("binary search locates target and handles missing target", () => {
  const found = traceBinarySearch([2, 4, 6, 8, 10], 8);
  assert.match(found[found.length - 1].message, /index 3/);

  const miss = traceBinarySearch([2, 4, 6, 8, 10], 5);
  assert.match(miss[miss.length - 1].message, /not found/);
});

test("dijkstra computes shortest paths, marks unreachable as Infinity, and rejects negative weights", () => {
  const adj = [
    [{ to: 1, weight: 2 }, { to: 2, weight: 5 }],
    [{ to: 2, weight: 1 }],
    [],
    [], // disconnected node 3
  ];
  const res = dijkstraShortestPaths(4, adj, 0);
  assert.deepEqual(res.dist, [0, 2, 3, Infinity]);
  assert.throws(
    () => dijkstraShortestPaths(2, [[{ to: 1, weight: -3 }], []], 0),
    /negative/,
  );
});
