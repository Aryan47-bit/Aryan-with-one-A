export const PYSTL_BENCHMARKS = [
  {
    workload: "100k batched hash lookups",
    pythonBaseline: "5.46 ms",
    pystl: "0.38 ms",
    interpretation: "14.24× in published environment",
  },
  {
    workload: "Peak RAM, 500k pairs",
    pythonBaseline: "20.01 MB",
    pystl: "9.72 MB",
    interpretation: "~2.06× baseline / pystl",
  },
  {
    workload: "100k single-key FFI lookups",
    pythonBaseline: "5.24 ms",
    pystl: "12.48 ms",
    interpretation: "Scalar FFI overhead; not universally faster",
  },
] as const;

export function flatHashProbeTrace(keys: number[], capacity = 11): Array<{
  key: number;
  idealSlot: number;
  finalSlot: number;
  probes: number[];
}> {
  const table: (number | null)[] = Array(capacity).fill(null);
  const trace: Array<{
    key: number;
    idealSlot: number;
    finalSlot: number;
    probes: number[];
  }> = [];

  for (const key of keys) {
    const idealSlot = ((key % capacity) + capacity) % capacity;
    const probes: number[] = [];
    let slot = idealSlot;
    for (let step = 0; step < capacity; step++) {
      probes.push(slot);
      if (table[slot] === null || table[slot] === key) {
        table[slot] = key;
        trace.push({ key, idealSlot, finalSlot: slot, probes });
        break;
      }
      slot = (slot + 1) % capacity;
    }
  }
  return trace;
}

export function runJsTypedArrayMicrobench(count = 100000): {
  typedMs: number;
  boxedMs: number;
  checksum: number;
} {
  const typed = new Int32Array(count);
  const boxed: Array<{ v: number }> = new Array(count);
  for (let i = 0; i < count; i++) {
    typed[i] = i & 1023;
    boxed[i] = { v: i & 1023 };
  }

  // Warmup
  let s0 = 0;
  for (let i = 0; i < 1000; i++) s0 += typed[i] + boxed[i].v;

  const t1 = performance.now();
  let sumTyped = 0;
  for (let r = 0; r < 5; r++) {
    for (let i = 0; i < count; i++) sumTyped += typed[i];
  }
  const typedMs = Number(((performance.now() - t1) / 5).toFixed(3));

  const t2 = performance.now();
  let sumBoxed = 0;
  for (let r = 0; r < 5; r++) {
    for (let i = 0; i < count; i++) sumBoxed += boxed[i].v;
  }
  const boxedMs = Number(((performance.now() - t2) / 5).toFixed(3));

  return { typedMs, boxedMs, checksum: (sumTyped + sumBoxed + s0) & 0xffff };
}
