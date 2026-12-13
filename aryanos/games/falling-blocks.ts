import { shuffle, type GameStatus } from "./shared.ts";

export const FB_COLS = 10;
export const FB_ROWS = 20;

export type PieceType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";
const PIECES: PieceType[] = ["I", "O", "T", "S", "Z", "J", "L"];

const SHAPES: Record<PieceType, number[][][]> = {
  I: [
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[2, 0], [2, 1], [2, 2], [2, 3]],
    [[0, 2], [1, 2], [2, 2], [3, 2]],
    [[1, 0], [1, 1], [1, 2], [1, 3]],
  ],
  O: [
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
  ],
  T: [
    [[1, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [1, 2]],
    [[1, 0], [0, 1], [1, 1], [1, 2]],
  ],
  S: [
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, 0], [1, 1], [2, 1], [2, 2]],
    [[1, 1], [2, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]],
  ],
  Z: [
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[2, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [1, 2], [2, 2]],
    [[1, 0], [0, 1], [1, 1], [0, 2]],
  ],
  J: [
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [2, 2]],
    [[1, 0], [1, 1], [0, 2], [1, 2]],
  ],
  L: [
    [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [2, 2]],
    [[0, 1], [1, 1], [2, 1], [0, 2]],
    [[0, 0], [1, 0], [1, 1], [1, 2]],
  ],
};

export interface ActivePiece {
  type: PieceType;
  rot: number;
  x: number;
  y: number;
}

export interface FallingBlocksState {
  board: (PieceType | null)[]; // FB_ROWS * FB_COLS
  active: ActivePiece;
  hold: PieceType | null;
  usedHold: boolean;
  queue: PieceType[];
  rng: number;
  score: number;
  lines: number;
  level: number;
  lockTicks?: number;
  lockResets?: number;
  over: boolean;
}

export type FallingBlocksAction =
  | { type: "move"; dx: number }
  | { type: "rotate"; dir: 1 | -1 }
  | { type: "softDrop" }
  | { type: "hardDrop" }
  | { type: "hold" }
  | { type: "tick" }
  | { type: "reset"; seed: number };

export function pieceCells(p: ActivePiece): Array<[number, number]> {
  return SHAPES[p.type][p.rot].map(([dx, dy]) => [p.x + dx, p.y + dy]);
}

function collides(board: (PieceType | null)[], p: ActivePiece): boolean {
  for (const [cx, cy] of pieceCells(p)) {
    if (cx < 0 || cx >= FB_COLS || cy >= FB_ROWS) return true;
    if (cy >= 0 && board[cy * FB_COLS + cx] !== null) return true;
  }
  return false;
}

function refillQueue(queue: PieceType[], rng: number): { queue: PieceType[]; rng: number } {
  let q = [...queue];
  let currRng = rng;
  while (q.length < 7) {
    const bag = shuffle(PIECES, currRng);
    currRng = bag.rng;
    q = [...q, ...bag.items];
  }
  return { queue: q, rng: currRng };
}

function spawnPiece(type: PieceType): ActivePiece {
  return { type, rot: 0, x: 3, y: 0 };
}

export function ghostY(state: FallingBlocksState): number {
  let p = { ...state.active };
  while (!collides(state.board, { ...p, y: p.y + 1 })) {
    p = { ...p, y: p.y + 1 };
  }
  return p.y;
}

export function initialFallingBlocks(seed = 1): FallingBlocksState {
  const { queue, rng } = refillQueue([], seed | 0);
  const [first, ...rest] = queue;
  const filled = refillQueue(rest, rng);
  return {
    board: Array(FB_ROWS * FB_COLS).fill(null),
    active: spawnPiece(first),
    hold: null,
    usedHold: false,
    queue: filled.queue,
    rng: filled.rng,
    score: 0,
    lines: 0,
    level: 1,
    lockTicks: 0,
    lockResets: 0,
    over: false,
  };
}

function lockPiece(state: FallingBlocksState, piece: ActivePiece, bonus: number): FallingBlocksState {
  const board = [...state.board];
  for (const [cx, cy] of pieceCells(piece)) {
    if (cy >= 0 && cy < FB_ROWS && cx >= 0 && cx < FB_COLS) {
      board[cy * FB_COLS + cx] = piece.type;
    }
  }

  let cleared = 0;
  const keptRows: (PieceType | null)[][] = [];
  for (let r = 0; r < FB_ROWS; r++) {
    const row = board.slice(r * FB_COLS, (r + 1) * FB_COLS);
    if (row.every((cell) => cell !== null)) {
      cleared++;
    } else {
      keptRows.push(row);
    }
  }
  while (keptRows.length < FB_ROWS) {
    keptRows.unshift(Array(FB_COLS).fill(null));
  }
  const nextBoard = keptRows.flat();
  const lineScores = [0, 100, 300, 500, 800];
  const nextLines = state.lines + cleared;
  const nextLevel = 1 + Math.floor(nextLines / 10);
  const nextScore = state.score + lineScores[cleared] * state.level + bonus;

  const [nextType, ...rest] = state.queue;
  const filled = refillQueue(rest, state.rng);
  const nextActive = spawnPiece(nextType);
  const over = collides(nextBoard, nextActive);

  return {
    board: nextBoard,
    active: nextActive,
    hold: state.hold,
    usedHold: false,
    queue: filled.queue,
    rng: filled.rng,
    score: nextScore,
    lines: nextLines,
    level: nextLevel,
    lockTicks: 0,
    lockResets: 0,
    over,
  };
}

export function reduceFallingBlocks(
  state: FallingBlocksState,
  action: FallingBlocksAction,
): FallingBlocksState {
  if (action.type === "reset") return initialFallingBlocks(action.seed);
  if (state.over) return state;

  if (action.type === "move") {
    const candidate = { ...state.active, x: state.active.x + action.dx };
    if (collides(state.board, candidate)) return state;
    const grounded = collides(state.board, { ...candidate, y: candidate.y + 1 });
    const resets = state.lockResets ?? 0;
    return {
      ...state,
      active: candidate,
      lockTicks: grounded && resets < 4 ? 0 : state.lockTicks,
      lockResets: grounded && resets < 4 ? resets + 1 : resets,
    };
  }

  if (action.type === "rotate") {
    const nextRot = (state.active.rot + action.dir + 4) % 4;
    const kicks = [0, -1, 1, -2, 2];
    for (const kx of kicks) {
      const candidate = { ...state.active, rot: nextRot, x: state.active.x + kx };
      if (!collides(state.board, candidate)) {
        const grounded = collides(state.board, { ...candidate, y: candidate.y + 1 });
        const resets = state.lockResets ?? 0;
        return {
          ...state,
          active: candidate,
          lockTicks: grounded && resets < 4 ? 0 : state.lockTicks,
          lockResets: grounded && resets < 4 ? resets + 1 : resets,
        };
      }
    }
    return state;
  }

  if (action.type === "softDrop" || action.type === "tick") {
    const candidate = { ...state.active, y: state.active.y + 1 };
    if (!collides(state.board, candidate)) {
      return {
        ...state,
        active: candidate,
        lockTicks: 0,
        score: action.type === "softDrop" ? state.score + 1 : state.score,
      };
    }
    if (action.type === "tick" && (state.lockTicks ?? 0) < 1) {
      return { ...state, lockTicks: (state.lockTicks ?? 0) + 1 };
    }
    return lockPiece(state, state.active, 0);
  }

  if (action.type === "hardDrop") {
    const y = ghostY(state);
    const dist = Math.max(0, y - state.active.y);
    return lockPiece(state, { ...state.active, y }, dist * 2);
  }

  if (action.type === "hold") {
    if (state.usedHold) return state;
    if (state.hold === null) {
      const [nextType, ...rest] = state.queue;
      const filled = refillQueue(rest, state.rng);
      const nextActive = spawnPiece(nextType);
      return {
        ...state,
        active: nextActive,
        hold: state.active.type,
        usedHold: true,
        queue: filled.queue,
        rng: filled.rng,
        over: collides(state.board, nextActive),
      };
    }
    const swapped = spawnPiece(state.hold);
    return {
      ...state,
      active: swapped,
      hold: state.active.type,
      usedHold: true,
      over: collides(state.board, swapped),
    };
  }

  return state;
}

export function statusFallingBlocks(state: FallingBlocksState): GameStatus {
  return state.over ? "lost" : "playing";
}
