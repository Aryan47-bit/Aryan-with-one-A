import type { GameStatus } from "./shared.ts";

export type CheckersPlayer = 1 | 2; // 1 moves UP (-1 row), 2 moves DOWN (+1 row)
export interface CheckersPiece {
  player: CheckersPlayer;
  king: boolean;
}

export interface CheckersMove {
  from: number;
  to: number;
  captured?: number;
}

export interface CheckersState {
  board: (CheckersPiece | null)[]; // 64 squares
  turn: CheckersPlayer;
  chainIndex: number | null; // piece forced to continue multi-jump
  winner: CheckersPlayer | "draw" | null;
  quietMoves?: number;
  vsAi: boolean;
}

export type CheckersAction =
  | { type: "move"; from: number; to: number }
  | { type: "reset"; vsAi?: boolean };

function isDark(idx: number): boolean {
  const r = Math.floor(idx / 8);
  const c = idx % 8;
  return (r + c) % 2 === 1;
}

function getMoveDirs(piece: CheckersPiece): number[] {
  if (piece.king) return [-1, 1];
  return piece.player === 1 ? [-1] : [1];
}

export function legalCheckersMoves(state: CheckersState): CheckersMove[] {
  if (state.winner !== null) return [];
  const captures: CheckersMove[] = [];
  const quiets: CheckersMove[] = [];

  const startIndices =
    state.chainIndex !== null
      ? [state.chainIndex]
      : Array.from({ length: 64 }, (_, i) => i);

  for (const idx of startIndices) {
    const piece = state.board[idx];
    if (!piece || piece.player !== state.turn) continue;
    const r = Math.floor(idx / 8);
    const c = idx % 8;
    const dirs = getMoveDirs(piece);

    for (const dr of dirs) {
      for (const dc of [-1, 1]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
        const nIdx = nr * 8 + nc;
        const target = state.board[nIdx];
        if (target === null && state.chainIndex === null) {
          quiets.push({ from: idx, to: nIdx });
        } else if (target && target.player !== state.turn) {
          const jr = r + dr * 2;
          const jc = c + dc * 2;
          if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8) {
            const jIdx = jr * 8 + jc;
            if (state.board[jIdx] === null) {
              captures.push({ from: idx, to: jIdx, captured: nIdx });
            }
          }
        }
      }
    }
  }

  return captures.length > 0 ? captures : quiets;
}

export function initialCheckers(vsAi = true): CheckersState {
  const board: (CheckersPiece | null)[] = Array(64).fill(null);
  for (let i = 0; i < 64; i++) {
    if (!isDark(i)) continue;
    const r = Math.floor(i / 8);
    if (r < 3) board[i] = { player: 2, king: false };
    else if (r > 4) board[i] = { player: 1, king: false };
  }
  return {
    board,
    turn: 1,
    chainIndex: null,
    winner: null,
    quietMoves: 0,
    vsAi,
  };
}

function applySingleMove(state: CheckersState, move: CheckersMove): CheckersState {
  const nextBoard = state.board.map((p) => (p ? { ...p } : null));
  const piece = { ...nextBoard[move.from]! };
  nextBoard[move.from] = null;

  let promoted = false;
  const destRow = Math.floor(move.to / 8);
  if (!piece.king && ((piece.player === 1 && destRow === 0) || (piece.player === 2 && destRow === 7))) {
    piece.king = true;
    promoted = true;
  }
  nextBoard[move.to] = piece;

  const quietMoves = move.captured !== undefined || promoted ? 0 : (state.quietMoves ?? 0) + 1;

  if (move.captured !== undefined) {
    nextBoard[move.captured] = null;
    if (!promoted) {
      const chainCandidate: CheckersState = {
        ...state,
        board: nextBoard,
        chainIndex: move.to,
        quietMoves,
      };
      const followUps = legalCheckersMoves(chainCandidate).filter(
        (m) => m.captured !== undefined,
      );
      if (followUps.length > 0) {
        return chainCandidate;
      }
    }
  }

  const nextTurn: CheckersPlayer = state.turn === 1 ? 2 : 1;
  const nextState: CheckersState = {
    ...state,
    board: nextBoard,
    turn: nextTurn,
    chainIndex: null,
    quietMoves,
  };

  if (quietMoves >= 40) {
    return { ...nextState, winner: "draw" };
  }

  const oppHasPieces = nextBoard.some((p) => p?.player === nextTurn);
  const oppMoves = legalCheckersMoves(nextState);
  if (!oppHasPieces || oppMoves.length === 0) {
    return { ...nextState, winner: state.turn };
  }
  return nextState;
}

export function reduceCheckers(
  state: CheckersState,
  action: CheckersAction,
): CheckersState {
  if (action.type === "reset") return initialCheckers(action.vsAi ?? state.vsAi);
  if (state.winner !== null) return state;

  const legal = legalCheckersMoves(state);
  const chosen = legal.find((m) => m.from === action.from && m.to === action.to);
  if (!chosen) return state;

  let next = applySingleMove(state, chosen);
  while (next.winner === null && next.vsAi && next.turn === 2) {
    const aiLegal = legalCheckersMoves(next);
    if (aiLegal.length === 0) break;
    const cap = aiLegal.find((m) => m.captured !== undefined) ?? aiLegal[0];
    next = applySingleMove(next, cap);
  }
  return next;
}

export function statusCheckers(state: CheckersState): GameStatus {
  if (state.winner === "draw") return "draw";
  if (state.winner === 1) return "won";
  if (state.winner === 2) return state.vsAi ? "lost" : "complete";
  return "playing";
}
