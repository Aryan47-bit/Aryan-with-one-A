import { nextRandom, randInt, type GameStatus } from "./shared.ts";

export type Direction = "up" | "down" | "left" | "right";

export interface Game2048State {
  grid: number[]; // 16 cells, row-major
  score: number;
  rng: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
  prev?: { grid: number[]; score: number; rng: number };
}

export type Game2048Action =
  | { type: "move"; dir: Direction }
  | { type: "continue" }
  | { type: "undo" }
  | { type: "reset"; seed: number };

function spawnTile(grid: number[], rng: number): { grid: number[]; rng: number } {
  const empty: number[] = [];
  for (let i = 0; i < 16; i++) {
    if (grid[i] === 0) empty.push(i);
  }
  if (empty.length === 0) return { grid, rng };
  const [idxPick, rng1] = randInt(rng, empty.length);
  const [valPick, rng2] = nextRandom(rng1);
  const next = [...grid];
  next[empty[idxPick]] = valPick < 0.9 ? 2 : 4;
  return { grid: next, rng: rng2 };
}

export function slideLine(line: number[]): { out: number[]; gained: number } {
  const nonZero = line.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }
  while (merged.length < 4) merged.push(0);
  return { out: merged, gained };
}

function hasMoves(grid: number[]): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = grid[r * 4 + c];
      if (v === 0) return true;
      if (c < 3 && grid[r * 4 + c + 1] === v) return true;
      if (r < 3 && grid[(r + 1) * 4 + c] === v) return true;
    }
  }
  return false;
}

export function initial2048(seed = 1): Game2048State {
  let grid = Array(16).fill(0);
  let rng = seed | 0;
  ({ grid, rng } = spawnTile(grid, rng));
  ({ grid, rng } = spawnTile(grid, rng));
  return {
    grid,
    score: 0,
    rng,
    won: false,
    keepPlaying: false,
    over: false,
  };
}

export function reduce2048(
  state: Game2048State,
  action: Game2048Action,
): Game2048State {
  if (action.type === "reset") return initial2048(action.seed);
  if (action.type === "continue") {
    return state.won ? { ...state, keepPlaying: true } : state;
  }
  if (action.type === "undo") {
    if (!state.prev) return state;
    return {
      ...state,
      grid: state.prev.grid,
      score: state.prev.score,
      rng: state.prev.rng,
      over: !hasMoves(state.prev.grid),
      prev: undefined,
    };
  }
  if (state.over || (state.won && !state.keepPlaying)) return state;

  const next = Array(16).fill(0);
  let gained = 0;
  let changed = false;

  for (let i = 0; i < 4; i++) {
    const line: number[] = [];
    for (let j = 0; j < 4; j++) {
      const idx =
        action.dir === "left"
          ? i * 4 + j
          : action.dir === "right"
            ? i * 4 + (3 - j)
            : action.dir === "up"
              ? j * 4 + i
              : (3 - j) * 4 + i;
      line.push(state.grid[idx]);
    }
    const res = slideLine(line);
    gained += res.gained;
    for (let j = 0; j < 4; j++) {
      const idx =
        action.dir === "left"
          ? i * 4 + j
          : action.dir === "right"
            ? i * 4 + (3 - j)
            : action.dir === "up"
              ? j * 4 + i
              : (3 - j) * 4 + i;
      next[idx] = res.out[j];
      if (next[idx] !== state.grid[idx]) changed = true;
    }
  }

  if (!changed) return state;

  const spawned = spawnTile(next, state.rng);
  const won = state.won || spawned.grid.some((v) => v >= 2048);
  const over = !hasMoves(spawned.grid);

  return {
    grid: spawned.grid,
    score: state.score + gained,
    rng: spawned.rng,
    won,
    keepPlaying: state.keepPlaying,
    over,
    prev: { grid: state.grid, score: state.score, rng: state.rng },
  };
}

export function status2048(state: Game2048State): GameStatus {
  if (state.won && !state.keepPlaying) return "won";
  if (state.over) return "lost";
  return "playing";
}
