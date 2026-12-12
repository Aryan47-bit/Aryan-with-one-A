import { randInt, type GameStatus } from "./shared.ts";

export const LADDERS: Record<number, number> = {
  4: 14,
  9: 31,
  20: 38,
  28: 84,
  40: 59,
  51: 67,
  63: 81,
  71: 91,
};

export const SNAKES: Record<number, number> = {
  17: 7,
  54: 34,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  99: 78,
};

export interface SnakesLaddersState {
  playerCount: number;
  positions: number[]; // 0..100
  turn: number;
  lastRoll: number | null;
  winner: number | null;
  rng: number;
  log: string;
}

export type SnakesLaddersAction =
  | { type: "roll" }
  | { type: "reset"; seed: number; playerCount?: number };

export function squareToCoords(square: number): { row: number; col: number } {
  if (square <= 0) return { row: 9, col: 0 };
  const zeroBased = square - 1;
  const rowFromBottom = Math.floor(zeroBased / 10);
  const row = 9 - rowFromBottom;
  const offset = zeroBased % 10;
  const col = rowFromBottom % 2 === 0 ? offset : 9 - offset;
  return { row, col };
}

export function initialSnakesLadders(
  seed = 1,
  playerCount = 2,
): SnakesLaddersState {
  const count = Math.min(4, Math.max(2, playerCount));
  return {
    playerCount: count,
    positions: Array(count).fill(0),
    turn: 0,
    lastRoll: null,
    winner: null,
    rng: seed | 0,
    log: "Player 1's turn to roll.",
  };
}

export function reduceSnakesLadders(
  state: SnakesLaddersState,
  action: SnakesLaddersAction,
): SnakesLaddersState {
  if (action.type === "reset") {
    return initialSnakesLadders(action.seed, action.playerCount ?? state.playerCount);
  }
  if (state.winner !== null) return state;

  const [roll0, nextRng] = randInt(state.rng, 6);
  const roll = roll0 + 1;
  const curr = state.positions[state.turn];
  let nextPos = curr + roll;
  let note = `Player ${state.turn + 1} rolled ${roll}`;

  if (nextPos > 100) {
    nextPos = curr;
    note += ` (overshot 100, stays at ${curr}).`;
  } else {
    if (LADDERS[nextPos] !== undefined) {
      const dest = LADDERS[nextPos];
      note += ` → climbed ladder ${nextPos}→${dest}!`;
      nextPos = dest;
    } else if (SNAKES[nextPos] !== undefined) {
      const dest = SNAKES[nextPos];
      note += ` → snake ${nextPos}→${dest}!`;
      nextPos = dest;
    } else {
      note += ` → square ${nextPos}.`;
    }
  }

  const nextPositions = [...state.positions];
  nextPositions[state.turn] = nextPos;
  const winner = nextPos === 100 ? state.turn : null;
  const nextTurn = winner === null ? (state.turn + 1) % state.playerCount : state.turn;

  return {
    ...state,
    positions: nextPositions,
    turn: nextTurn,
    lastRoll: roll,
    winner,
    rng: nextRng,
    log: winner !== null ? `Player ${winner + 1} reached 100 and won!` : note,
  };
}

export function statusSnakesLadders(state: SnakesLaddersState): GameStatus {
  if (state.winner === 0) return "won";
  if (state.winner !== null) return "complete";
  return "playing";
}
