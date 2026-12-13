import type { GameStatus } from "./shared.ts";

export type Mark = "X" | "O" | null;
export type Difficulty = "2p" | "easy" | "hard";

export interface TicTacToeState {
  board: Mark[];
  turn: "X" | "O";
  winner: "X" | "O" | "draw" | null;
  winLine: number[] | null;
  mode: Difficulty;
  moves: number;
}

export type TicTacToeAction =
  | { type: "move"; index: number }
  | { type: "reset"; mode?: Difficulty };

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function evaluateBoard(board: Mark[]): {
  winner: "X" | "O" | "draw" | null;
  winLine: number[] | null;
} {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winLine: line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: "draw", winLine: null };
  }
  return { winner: null, winLine: null };
}

function minimax(board: Mark[], isMaximizing: boolean, depth: number): number {
  const { winner } = evaluateBoard(board);
  if (winner === "O") return 10 - depth;
  if (winner === "X") return depth - 10;
  if (winner === "draw") return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = isMaximizing ? "O" : "X";
      const score = minimax(board, !isMaximizing, depth + 1);
      board[i] = null;
      best = isMaximizing ? Math.max(best, score) : Math.min(best, score);
    }
  }
  return best;
}

export function bestTicTacToeMove(board: Mark[], aiMark: "X" | "O"): number {
  const isMax = aiMark === "O";
  let bestScore = isMax ? -Infinity : Infinity;
  let bestIdx = -1;
  const copy = [...board];
  for (let i = 0; i < 9; i++) {
    if (copy[i] === null) {
      copy[i] = aiMark;
      const score = minimax(copy, !isMax, 0);
      copy[i] = null;
      if (isMax ? score > bestScore : score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
  }
  return bestIdx;
}

export function initialTicTacToe(mode: Difficulty = "hard"): TicTacToeState {
  return {
    board: Array(9).fill(null),
    turn: "X",
    winner: null,
    winLine: null,
    mode,
    moves: 0,
  };
}

export function reduceTicTacToe(
  state: TicTacToeState,
  action: TicTacToeAction,
): TicTacToeState {
  if (action.type === "reset") {
    return initialTicTacToe(action.mode ?? state.mode);
  }
  if (state.winner !== null) return state;
  const idx = action.index;
  if (!Number.isInteger(idx) || idx < 0 || idx > 8 || state.board[idx] !== null) {
    return state;
  }

  const nextBoard = [...state.board];
  nextBoard[idx] = state.turn;
  const eval1 = evaluateBoard(nextBoard);
  const nextTurn = state.turn === "X" ? "O" : "X";

  let nextState: TicTacToeState = {
    ...state,
    board: nextBoard,
    turn: nextTurn,
    winner: eval1.winner,
    winLine: eval1.winLine,
    moves: state.moves + 1,
  };

  if (nextState.winner === null && state.mode !== "2p" && nextState.turn === "O") {
    let aiIdx = -1;
    if (state.mode === "hard") {
      aiIdx = bestTicTacToeMove(nextState.board, "O");
    } else {
      const legal = nextState.board
        .map((c, i) => (c === null ? i : -1))
        .filter((i) => i !== -1);
      if (legal.length > 0) aiIdx = legal[0];
    }
    if (aiIdx !== -1) {
      const aiBoard = [...nextState.board];
      aiBoard[aiIdx] = "O";
      const eval2 = evaluateBoard(aiBoard);
      nextState = {
        ...nextState,
        board: aiBoard,
        turn: "X",
        winner: eval2.winner,
        winLine: eval2.winLine,
        moves: nextState.moves + 1,
      };
    }
  }

  return nextState;
}

export function statusTicTacToe(state: TicTacToeState): GameStatus {
  if (state.winner === "X") return "won";
  if (state.winner === "O") return state.mode === "2p" ? "complete" : "lost";
  if (state.winner === "draw") return "draw";
  return "playing";
}
