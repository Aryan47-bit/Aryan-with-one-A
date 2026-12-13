import type { GameStatus } from "./shared.ts";

export const ROWS = 6;
export const COLS = 7;
export type Disc = 1 | 2 | 0;

export interface ConnectFourState {
  board: Disc[]; // 6 * 7 = 42, row 0 is top
  turn: 1 | 2;
  winner: 1 | 2 | "draw" | null;
  winLine: number[] | null;
  vsAi: boolean;
}

export type ConnectFourAction =
  | { type: "drop"; col: number }
  | { type: "reset"; vsAi?: boolean };

function checkWin(board: Disc[]): {
  winner: 1 | 2 | "draw" | null;
  winLine: number[] | null;
} {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r * COLS + c];
      if (p === 0) continue;
      for (const [dr, dc] of dirs) {
        const line = [r * COLS + c];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
          if (board[nr * COLS + nc] !== p) break;
          line.push(nr * COLS + nc);
        }
        if (line.length === 4) return { winner: p, winLine: line };
      }
    }
  }
  if (board.every((cell) => cell !== 0)) {
    return { winner: "draw", winLine: null };
  }
  return { winner: null, winLine: null };
}

function dropRow(board: Disc[], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r * COLS + col] === 0) return r;
  }
  return -1;
}

function chooseAiCol(board: Disc[]): number {
  const legal: number[] = [];
  for (let c = 0; c < COLS; c++) {
    if (dropRow(board, c) !== -1) legal.push(c);
  }
  if (legal.length === 0) return -1;

  // 1. Win if possible
  for (const c of legal) {
    const r = dropRow(board, c);
    const copy = [...board];
    copy[r * COLS + c] = 2;
    if (checkWin(copy).winner === 2) return c;
  }
  // 2. Block player 1 win
  for (const c of legal) {
    const r = dropRow(board, c);
    const copy = [...board];
    copy[r * COLS + c] = 1;
    if (checkWin(copy).winner === 1) return c;
  }
  // 3. Prefer center columns
  const order = [3, 2, 4, 1, 5, 0, 6];
  for (const c of order) {
    if (legal.includes(c)) return c;
  }
  return legal[0];
}

export function initialConnectFour(vsAi = true): ConnectFourState {
  return {
    board: Array(ROWS * COLS).fill(0) as Disc[],
    turn: 1,
    winner: null,
    winLine: null,
    vsAi,
  };
}

export function reduceConnectFour(
  state: ConnectFourState,
  action: ConnectFourAction,
): ConnectFourState {
  if (action.type === "reset") {
    return initialConnectFour(action.vsAi ?? state.vsAi);
  }
  if (state.winner !== null) return state;
  const col = action.col;
  if (!Number.isInteger(col) || col < 0 || col >= COLS) return state;
  const row = dropRow(state.board, col);
  if (row === -1) return state;

  const nextBoard = [...state.board];
  nextBoard[row * COLS + col] = state.turn;
  const eval1 = checkWin(nextBoard);
  let next: ConnectFourState = {
    ...state,
    board: nextBoard,
    turn: state.turn === 1 ? 2 : 1,
    winner: eval1.winner,
    winLine: eval1.winLine,
  };

  if (next.winner === null && state.vsAi && next.turn === 2) {
    const aiCol = chooseAiCol(next.board);
    if (aiCol !== -1) {
      const aiRow = dropRow(next.board, aiCol);
      const aiBoard = [...next.board];
      aiBoard[aiRow * COLS + aiCol] = 2;
      const eval2 = checkWin(aiBoard);
      next = {
        ...next,
        board: aiBoard,
        turn: 1,
        winner: eval2.winner,
        winLine: eval2.winLine,
      };
    }
  }
  return next;
}

export function statusConnectFour(state: ConnectFourState): GameStatus {
  if (state.winner === 1) return "won";
  if (state.winner === 2) return state.vsAi ? "lost" : "complete";
  if (state.winner === "draw") return "draw";
  return "playing";
}
