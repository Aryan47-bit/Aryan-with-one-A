export interface AlgoStep {
  array: number[];
  active: number[];
  sorted?: number[];
  message: string;
  comparisons: number;
  swaps: number;
}

export function traceBubbleSort(input: number[]): AlgoStep[] {
  const arr = [...input];
  const steps: AlgoStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sorted: number[] = [];

  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        active: [j, j + 1],
        sorted: [...sorted],
        message: `Compare indices ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})`,
        comparisons,
        swaps,
      });
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swaps++;
        steps.push({
          array: [...arr],
          active: [j, j + 1],
          sorted: [...sorted],
          message: `Swap ${arr[j + 1]} and ${arr[j]}`,
          comparisons,
          swaps,
        });
      }
    }
    sorted.push(arr.length - i - 1);
  }
  steps.push({
    array: [...arr],
    active: [],
    sorted: arr.map((_, idx) => idx),
    message: "Bubble sort complete.",
    comparisons,
    swaps,
  });
  return steps;
}

export function traceInsertionSort(input: number[]): AlgoStep[] {
  const arr = [...input];
  const steps: AlgoStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < arr.length; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      steps.push({
        array: [...arr],
        active: [j - 1, j],
        message: `Compare ${arr[j - 1]} and ${arr[j]}`,
        comparisons,
        swaps,
      });
      if (arr[j - 1] > arr[j]) {
        const tmp = arr[j];
        arr[j] = arr[j - 1];
        arr[j - 1] = tmp;
        swaps++;
        j--;
      } else {
        break;
      }
    }
  }
  steps.push({
    array: [...arr],
    active: [],
    sorted: arr.map((_, idx) => idx),
    message: "Insertion sort complete.",
    comparisons,
    swaps,
  });
  return steps;
}

export function traceBinarySearch(sortedArr: number[], target: number): AlgoStep[] {
  const steps: AlgoStep[] = [];
  let lo = 0;
  let hi = sortedArr.length - 1;
  let comparisons = 0;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparisons++;
    steps.push({
      array: [...sortedArr],
      active: [lo, mid, hi],
      message: `Probe mid=${mid} (val=${sortedArr[mid]}) vs target=${target}`,
      comparisons,
      swaps: 0,
    });
    if (sortedArr[mid] === target) {
      steps.push({
        array: [...sortedArr],
        active: [mid],
        sorted: [mid],
        message: `Found ${target} at index ${mid}.`,
        comparisons,
        swaps: 0,
      });
      return steps;
    }
    if (sortedArr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }

  steps.push({
    array: [...sortedArr],
    active: [],
    message: `${target} not found.`,
    comparisons,
    swaps: 0,
  });
  return steps;
}

export interface WeightedEdge {
  to: number;
  weight: number;
}

export function dijkstraShortestPaths(
  nodeCount: number,
  adj: WeightedEdge[][],
  source: number,
): { dist: number[]; visitedOrder: number[] } {
  for (let u = 0; u < adj.length; u++) {
    for (const e of adj[u]) {
      if (e.weight < 0) {
        throw new Error("Dijkstra does not support negative edge weights.");
      }
    }
  }
  const dist = Array(nodeCount).fill(Infinity);
  const visited = Array(nodeCount).fill(false);
  const visitedOrder: number[] = [];
  dist[source] = 0;

  for (let step = 0; step < nodeCount; step++) {
    let u = -1;
    for (let i = 0; i < nodeCount; i++) {
      if (!visited[i] && (u === -1 || dist[i] < dist[u])) {
        u = i;
      }
    }
    if (u === -1 || dist[u] === Infinity) break;
    visited[u] = true;
    visitedOrder.push(u);
    for (const edge of adj[u] ?? []) {
      const nd = dist[u] + edge.weight;
      if (nd < dist[edge.to]) {
        dist[edge.to] = nd;
      }
    }
  }
  return { dist, visitedOrder };
}
