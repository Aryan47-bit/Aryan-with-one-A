import type { GameStatus } from "./shared.ts";

export interface SudokuPuzzle {
  id: string;
  difficulty: "easy" | "medium";
  given: string; // 81 chars '0'-'9'
  solution: string; // 81 chars '1'-'9'
}

export const SUDOKU_PUZZLES: SudokuPuzzle[] = [
  {
    id: "classic-1",
    difficulty: "easy",
    given:
      "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
    solution:
      "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  },
  {
    id: "classic-2",
    difficulty: "medium",
    given:
      "009748000700000000020109000007000240064010590098000300000803020000000006000275900",
    solution:
      "519748632783652419426139875357986241264317598198524367975863124832491756641275983",
  },
];

export interface SudokuState {
  puzzleId: string;
  difficulty: "easy" | "medium";
  locked: boolean[];
  cells: number[]; // 0..9
  notes: number[][]; // pencil marks 1..9 per cell
  solution: number[];
  history: Array<{ cells: number[]; notes: number[][] }>;
  won: boolean;
}

export type SudokuAction =
  | { type: "setCell"; index: number; value: number }
  | { type: "toggleNote"; index: number; value: number }
  | { type: "undo" }
  | { type: "hint"; index: number }
  | { type: "reset"; puzzleIndex?: number };

export function findConflicts(cells: number[]): boolean[] {
  const bad = Array(81).fill(false);
  for (let i = 0; i < 81; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const r = Math.floor(i / 9);
    const c = i % 9;
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let k = 0; k < 9; k++) {
      const rIdx = r * 9 + k;
      if (rIdx !== i && cells[rIdx] === val) bad[i] = true;
      const cIdx = k * 9 + c;
      if (cIdx !== i && cells[cIdx] === val) bad[i] = true;
      const bIdx = (br + Math.floor(k / 3)) * 9 + (bc + (k % 3));
      if (bIdx !== i && cells[bIdx] === val) bad[i] = true;
    }
  }
  return bad;
}

export function isSudokuComplete(cells: number[]): boolean {
  if (cells.some((v) => v < 1 || v > 9)) return false;
  return !findConflicts(cells).some(Boolean);
}

export function initialSudoku(puzzleIndex = 0): SudokuState {
  const p = SUDOKU_PUZZLES[puzzleIndex % SUDOKU_PUZZLES.length];
  const cells = p.given.split("").map(Number);
  const solution = p.solution.split("").map(Number);
  return {
    puzzleId: p.id,
    difficulty: p.difficulty,
    locked: cells.map((v) => v !== 0),
    cells,
    notes: Array.from({ length: 81 }, () => []),
    solution,
    history: [],
    won: false,
  };
}

export function reduceSudoku(state: SudokuState, action: SudokuAction): SudokuState {
  if (action.type === "reset") {
    const currIdx = SUDOKU_PUZZLES.findIndex((p) => p.id === state.puzzleId);
    return initialSudoku(action.puzzleIndex ?? Math.max(0, currIdx));
  }
  if (action.type === "undo") {
    if (state.history.length === 0) return state;
    const prev = state.history[state.history.length - 1];
    return {
      ...state,
      cells: prev.cells,
      notes: prev.notes,
      history: state.history.slice(0, -1),
      won: isSudokuComplete(prev.cells),
    };
  }
  if (state.won) return state;

  const { index } = action;
  if (index < 0 || index >= 81 || state.locked[index]) return state;

  const pushHist = [
    ...state.history,
    { cells: [...state.cells], notes: state.notes.map((n) => [...n]) },
  ].slice(-40);

  if (action.type === "setCell") {
    const val = action.value;
    if (!Number.isInteger(val) || val < 0 || val > 9) return state;
    const nextCells = [...state.cells];
    nextCells[index] = val;
    const nextNotes = state.notes.map((n, i) => (i === index ? [] : [...n]));
    return {
      ...state,
      cells: nextCells,
      notes: nextNotes,
      history: pushHist,
      won: isSudokuComplete(nextCells),
    };
  }

  if (action.type === "toggleNote") {
    const val = action.value;
    if (!Number.isInteger(val) || val < 1 || val > 9 || state.cells[index] !== 0) {
      return state;
    }
    const nextNotes = state.notes.map((n, i) => {
      if (i !== index) return [...n];
      return n.includes(val) ? n.filter((x) => x !== val) : [...n, val].sort((a, b) => a - b);
    });
    return { ...state, notes: nextNotes, history: pushHist };
  }

  if (action.type === "hint") {
    const nextCells = [...state.cells];
    nextCells[index] = state.solution[index];
    const nextNotes = state.notes.map((n, i) => (i === index ? [] : [...n]));
    return {
      ...state,
      cells: nextCells,
      notes: nextNotes,
      history: pushHist,
      won: isSudokuComplete(nextCells),
    };
  }

  return state;
}

export function statusSudoku(state: SudokuState): GameStatus {
  return state.won ? "won" : "playing";
}
