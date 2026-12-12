import { randInt, type GameStatus } from "./shared.ts";

// Progress per token:
// -1 = in yard
// 0..50 = 51 steps on shared 52-square track (relative to player's start)
// 51..55 = 5 home-lane squares
// 56 = finished home!
export const FINISH_STEP = 56;
export const SAFE_TRACK_SQUARES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const PLAYER_OFFSETS = [0, 13, 26, 39];

export interface LudoState {
  playerCount: number;
  tokens: number[][]; // tokens[player][0..3] in -1..56
  turn: number; // 0..playerCount-1
  dice: number | null;
  phase: "roll" | "move";
  winner: number | null;
  rng: number;
  log: string;
}

export type LudoAction =
  | { type: "roll" }
  | { type: "moveToken"; tokenIndex: number }
  | { type: "reset"; seed: number; playerCount?: number };

export function toGlobalSquare(player: number, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (PLAYER_OFFSETS[player] + progress) % 52;
}

export function legalTokens(state: LudoState): number[] {
  if (state.phase !== "move" || state.dice === null) return [];
  const d = state.dice;
  const pTokens = state.tokens[state.turn];
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    const pos = pTokens[i];
    if (pos === -1 && d === 6) out.push(i);
    else if (pos >= 0 && pos + d <= FINISH_STEP) out.push(i);
  }
  return out;
}

export function initialLudo(seed = 1, playerCount = 2): LudoState {
  const count = Math.min(4, Math.max(2, playerCount));
  return {
    playerCount: count,
    tokens: Array.from({ length: count }, () => [-1, -1, -1, -1]),
    turn: 0,
    dice: null,
    phase: "roll",
    winner: null,
    rng: seed | 0,
    log: "Player 1's turn to roll.",
  };
}

export function reduceLudo(state: LudoState, action: LudoAction): LudoState {
  if (action.type === "reset") {
    return initialLudo(action.seed, action.playerCount ?? state.playerCount);
  }
  if (state.winner !== null) return state;

  if (action.type === "roll") {
    if (state.phase !== "roll") return state;
    const [roll0, nextRng] = randInt(state.rng, 6);
    const dice = roll0 + 1;
    const temp: LudoState = {
      ...state,
      dice,
      phase: "move",
      rng: nextRng,
      log: `Player ${state.turn + 1} rolled ${dice}.`,
    };
    const legal = legalTokens(temp);
    if (legal.length === 0) {
      const nextTurn = (state.turn + 1) % state.playerCount;
      return {
        ...temp,
        phase: "roll",
        turn: nextTurn,
        log: `Player ${state.turn + 1} rolled ${dice} (no legal moves). Player ${nextTurn + 1}'s turn.`,
      };
    }
    return temp;
  }

  if (action.type === "moveToken") {
    if (state.phase !== "move" || state.dice === null) return state;
    const legal = legalTokens(state);
    if (!legal.includes(action.tokenIndex)) return state;

    const nextTokens = state.tokens.map((arr) => [...arr]);
    const currPos = nextTokens[state.turn][action.tokenIndex];
    const nextPos = currPos === -1 ? 0 : currPos + state.dice;
    nextTokens[state.turn][action.tokenIndex] = nextPos;

    let capturedMsg = "";
    const globalSq = toGlobalSquare(state.turn, nextPos);
    if (globalSq !== null && !SAFE_TRACK_SQUARES.has(globalSq)) {
      for (let other = 0; other < state.playerCount; other++) {
        if (other === state.turn) continue;
        for (let t = 0; t < 4; t++) {
          const otherGlobal = toGlobalSquare(other, nextTokens[other][t]);
          if (otherGlobal === globalSq) {
            nextTokens[other][t] = -1;
            capturedMsg = ` Captured Player ${other + 1}'s token!`;
          }
        }
      }
    }

    const won = nextTokens[state.turn].every((pos) => pos === FINISH_STEP);
    if (won) {
      return {
        ...state,
        tokens: nextTokens,
        winner: state.turn,
        phase: "roll",
        log: `Player ${state.turn + 1} wins!`,
      };
    }

    const extraTurn = state.dice === 6;
    const nextTurn = extraTurn ? state.turn : (state.turn + 1) % state.playerCount;
    return {
      ...state,
      tokens: nextTokens,
      turn: nextTurn,
      phase: "roll",
      log: `Player ${state.turn + 1} moved token ${action.tokenIndex + 1}.${capturedMsg}${extraTurn ? " Rolled 6: extra turn!" : ""}`,
    };
  }

  return state;
}

export function statusLudo(state: LudoState): GameStatus {
  if (state.winner === 0) return "won";
  if (state.winner !== null) return "complete";
  return "playing";
}
