export type GameStatus = "playing" | "won" | "lost" | "draw" | "complete";

export interface GameEngine<S, A> {
  initial(seed: number, options?: unknown): S;
  reduce(state: S, action: A): S;
  validate(state: unknown): state is S;
  status(state: S): GameStatus;
}

export interface SaveEnvelope<S> {
  gameId: string;
  schemaVersion: number;
  seed: number;
  updatedAt: number;
  state: S;
  bestScore?: number;
  options: unknown;
}

/**
 * Mulberry32 deterministic PRNG. Returns [nextFloat01, nextRngState].
 */
export function nextRandom(state: number): [number, number] {
  let t = (state + 0x6d2b79f5) | 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const val = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [val, nextState];
}

export function randInt(state: number, maxExclusive: number): [number, number] {
  const [val, nextState] = nextRandom(state);
  return [Math.floor(val * maxExclusive), nextState];
}

export function shuffle<T>(items: readonly T[], seed: number): { items: T[]; rng: number } {
  const arr = [...items];
  let rng = seed | 0;
  for (let i = arr.length - 1; i > 0; i--) {
    const [j, nextRng] = randInt(rng, i + 1);
    rng = nextRng;
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return { items: arr, rng };
}
