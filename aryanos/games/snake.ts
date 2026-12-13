import { randInt, type GameStatus } from "./shared.ts";

export type SnakeDir = "up" | "down" | "left" | "right";
export interface Point {
  x: number;
  y: number;
}

export interface SnakeState {
  width: number;
  height: number;
  snake: Point[]; // head is index 0
  dir: SnakeDir;
  queue: SnakeDir[];
  food: Point;
  score: number;
  rng: number;
  wrap: boolean;
  outcome: "playing" | "won" | "lost";
}

export type SnakeAction =
  | { type: "dir"; dir: SnakeDir }
  | { type: "tick" }
  | { type: "reset"; seed: number; wrap?: boolean };

const OPPOSITE: Record<SnakeDir, SnakeDir> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function spawnFood(
  snake: Point[],
  width: number,
  height: number,
  rng: number,
): { food: Point; rng: number } | null {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const empty: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!occupied.has(`${x},${y}`)) empty.push({ x, y });
    }
  }
  if (empty.length === 0) return null;
  const [idx, nextRng] = randInt(rng, empty.length);
  return { food: empty[idx], rng: nextRng };
}

export function initialSnake(
  seed = 1,
  width = 16,
  height = 16,
  wrap = false,
): SnakeState {
  const midX = Math.floor(width / 2);
  const midY = Math.floor(height / 2);
  const snake: Point[] = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY },
  ];
  const spawned = spawnFood(snake, width, height, seed | 0)!;
  return {
    width,
    height,
    snake,
    dir: "right",
    queue: [],
    food: spawned.food,
    score: 0,
    rng: spawned.rng,
    wrap,
    outcome: "playing",
  };
}

export function reduceSnake(state: SnakeState, action: SnakeAction): SnakeState {
  if (action.type === "reset") {
    return initialSnake(action.seed, state.width, state.height, action.wrap ?? state.wrap);
  }
  if (state.outcome !== "playing") return state;

  if (action.type === "dir") {
    const lastPlanned =
      state.queue.length > 0 ? state.queue[state.queue.length - 1] : state.dir;
    if (action.dir === lastPlanned || OPPOSITE[lastPlanned] === action.dir) {
      return state;
    }
    if (state.queue.length >= 2) return state;
    return { ...state, queue: [...state.queue, action.dir] };
  }

  // tick
  const nextDir = state.queue.length > 0 ? state.queue[0] : state.dir;
  const nextQueue = state.queue.slice(1);
  const head = state.snake[0];
  let nx = head.x + (nextDir === "right" ? 1 : nextDir === "left" ? -1 : 0);
  let ny = head.y + (nextDir === "down" ? 1 : nextDir === "up" ? -1 : 0);

  if (state.wrap) {
    nx = (nx + state.width) % state.width;
    ny = (ny + state.height) % state.height;
  } else if (nx < 0 || nx >= state.width || ny < 0 || ny >= state.height) {
    return { ...state, dir: nextDir, queue: nextQueue, outcome: "lost" };
  }

  const eating = nx === state.food.x && ny === state.food.y;
  // Tail vacates on non-growth tick so moving into current tail tip is legal
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((p) => p.x === nx && p.y === ny)) {
    return { ...state, dir: nextDir, queue: nextQueue, outcome: "lost" };
  }

  const nextSnake = [{ x: nx, y: ny }, ...(eating ? state.snake : state.snake.slice(0, -1))];
  if (!eating) {
    return {
      ...state,
      snake: nextSnake,
      dir: nextDir,
      queue: nextQueue,
    };
  }

  const spawned = spawnFood(nextSnake, state.width, state.height, state.rng);
  if (!spawned) {
    return {
      ...state,
      snake: nextSnake,
      dir: nextDir,
      queue: nextQueue,
      score: state.score + 1,
      outcome: "won",
    };
  }
  return {
    ...state,
    snake: nextSnake,
    dir: nextDir,
    queue: nextQueue,
    food: spawned.food,
    rng: spawned.rng,
    score: state.score + 1,
  };
}

export function statusSnake(state: SnakeState): GameStatus {
  return state.outcome;
}
