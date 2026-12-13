// Pure 784-128-10 forward pass + 2-4-2 trainable Backprop Sandbox

export interface MnistWeights {
  w1: Float32Array; // 784 * 128
  b1: Float32Array; // 128
  w2: Float32Array; // 128 * 10
  b2: Float32Array; // 10
  isDemoToy: boolean;
}

export function softmax(logits: Float32Array): Float32Array {
  let max = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (!Number.isFinite(logits[i])) throw new Error("Non-finite logit");
    if (logits[i] > max) max = logits[i];
  }
  const out = new Float32Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    out[i] = Math.exp(logits[i] - max);
    sum += out[i];
  }
  for (let i = 0; i < logits.length; i++) out[i] /= sum;
  return out;
}

export function createDeterministicDemoWeights(seed = 42): MnistWeights {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296 - 0.5) * 0.25;
  };
  const w1 = new Float32Array(784 * 128);
  const b1 = new Float32Array(128);
  const w2 = new Float32Array(128 * 10);
  const b2 = new Float32Array(10);
  for (let i = 0; i < w1.length; i++) w1[i] = next();
  for (let i = 0; i < w2.length; i++) w2[i] = next();
  return { w1, b1, w2, b2, isDemoToy: true };
}

export function forward784(
  x: Float32Array,
  weights: MnistWeights,
): { hidden: Float32Array; logits: Float32Array; probs: Float32Array; prediction: number } {
  if (x.length !== 784) throw new Error("Input must have length 784.");
  for (let i = 0; i < 784; i++) {
    if (!Number.isFinite(x[i])) throw new Error("Non-finite input pixel.");
  }

  const hidden = new Float32Array(128);
  for (let j = 0; j < 128; j++) {
    let acc = weights.b1[j];
    for (let i = 0; i < 784; i++) {
      acc += x[i] * weights.w1[i * 128 + j];
    }
    hidden[j] = acc > 0 ? acc : 0; // ReLU
  }

  const logits = new Float32Array(10);
  for (let k = 0; k < 10; k++) {
    let acc = weights.b2[k];
    for (let j = 0; j < 128; j++) {
      acc += hidden[j] * weights.w2[j * 10 + k];
    }
    logits[k] = acc;
  }

  const probs = softmax(logits);
  let prediction = 0;
  for (let k = 1; k < 10; k++) {
    if (probs[k] > probs[prediction]) prediction = k;
  }
  return { hidden, logits, probs, prediction };
}

// Trainable 2 -> 4 -> 2 Backprop Sandbox (XOR-like classification)
export interface ToyNet {
  w1: number[]; // 2 * 4 = 8
  b1: number[]; // 4
  w2: number[]; // 4 * 2 = 8
  b2: number[]; // 2
  step: number;
  lossHistory: number[];
}

const TOY_DATA: Array<{ x: [number, number]; y: 0 | 1 }> = [
  { x: [0.1, 0.1], y: 0 },
  { x: [0.9, 0.9], y: 0 },
  { x: [0.1, 0.9], y: 1 },
  { x: [0.9, 0.1], y: 1 },
];

export function initialToyNet(): ToyNet {
  return {
    w1: [0.6, -0.4, 0.5, -0.7, -0.5, 0.8, 0.4, 0.6],
    b1: [0.0, 0.1, -0.1, 0.0],
    w2: [0.5, -0.5, -0.6, 0.6, 0.7, -0.4, -0.3, 0.5],
    b2: [0.0, 0.0],
    step: 0,
    lossHistory: [],
  };
}

export function trainToyStep(net: ToyNet, lr = 0.25): ToyNet {
  const gw1 = Array(8).fill(0);
  const gb1 = Array(4).fill(0);
  const gw2 = Array(8).fill(0);
  const gb2 = Array(2).fill(0);
  let totalLoss = 0;

  for (const sample of TOY_DATA) {
    const h = Array(4).fill(0);
    for (let j = 0; j < 4; j++) {
      const z =
        sample.x[0] * net.w1[j] + sample.x[1] * net.w1[4 + j] + net.b1[j];
      h[j] = z > 0 ? z : 0;
    }
    const z2 = [0, 0];
    for (let k = 0; k < 2; k++) {
      let acc = net.b2[k];
      for (let j = 0; j < 4; j++) acc += h[j] * net.w2[j * 2 + k];
      z2[k] = acc;
    }
    const maxZ = Math.max(z2[0], z2[1]);
    const e0 = Math.exp(z2[0] - maxZ);
    const e1 = Math.exp(z2[1] - maxZ);
    const sumE = e0 + e1;
    const p = [e0 / sumE, e1 / sumE];
    totalLoss += -Math.log(Math.max(1e-7, p[sample.y]));

    const dz2 = [p[0] - (sample.y === 0 ? 1 : 0), p[1] - (sample.y === 1 ? 1 : 0)];
    for (let k = 0; k < 2; k++) {
      gb2[k] += dz2[k];
      for (let j = 0; j < 4; j++) gw2[j * 2 + k] += h[j] * dz2[k];
    }
    for (let j = 0; j < 4; j++) {
      if (h[j] <= 0) continue;
      const dh = dz2[0] * net.w2[j * 2] + dz2[1] * net.w2[j * 2 + 1];
      gb1[j] += dh;
      gw1[j] += sample.x[0] * dh;
      gw1[4 + j] += sample.x[1] * dh;
    }
  }

  const n = TOY_DATA.length;
  return {
    w1: net.w1.map((v, i) => v - (lr * gw1[i]) / n),
    b1: net.b1.map((v, i) => v - (lr * gb1[i]) / n),
    w2: net.w2.map((v, i) => v - (lr * gw2[i]) / n),
    b2: net.b2.map((v, i) => v - (lr * gb2[i]) / n),
    step: net.step + 1,
    lossHistory: [...net.lossHistory, Number((totalLoss / n).toFixed(4))].slice(-40),
  };
}
