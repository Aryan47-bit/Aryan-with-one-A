import { shuffle, type GameStatus } from "./shared.ts";

export interface MinesweeperCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

export interface MinesweeperState {
  rows: number;
  cols: number;
  mineCount: number;
  seed: number;
  generated: boolean;
  cells: MinesweeperCell[];
  outcome: "playing" | "won" | "lost";
}

export type MinesweeperAction =
  | { type: "reveal"; index: number }
  | { type: "flag"; index: number }
  | { type: "chord"; index: number }
  | { type: "reset"; seed: number; rows?: number; cols?: number; mineCount?: number };

function neighbors(index: number, rows: number, cols: number): number[] {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        out.push(nr * cols + nc);
      }
    }
  }
  return out;
}

function generateBoard(
  rows: number,
  cols: number,
  mineCount: number,
  safeIndex: number,
  seed: number,
): MinesweeperCell[] {
  const total = rows * cols;
  const safeSet = new Set([safeIndex]);
  if (total - mineCount > 9) {
    for (const n of neighbors(safeIndex, rows, cols)) safeSet.add(n);
  }
  const candidates: number[] = [];
  for (let i = 0; i < total; i++) {
    if (!safeSet.has(i)) candidates.push(i);
  }
  const { items } = shuffle(candidates, seed);
  const mineSet = new Set(items.slice(0, mineCount));

  const cells: MinesweeperCell[] = Array.from({ length: total }, (_, i) => ({
    mine: mineSet.has(i),
    revealed: false,
    flagged: false,
    adjacent: 0,
  }));

  for (let i = 0; i < total; i++) {
    if (!cells[i].mine) {
      cells[i].adjacent = neighbors(i, rows, cols).filter((n) => cells[n].mine).length;
    }
  }
  return cells;
}

function floodReveal(cells: MinesweeperCell[], startIdx: number, rows: number, cols: number) {
  const stack = [startIdx];
  while (stack.length > 0) {
    const idx = stack.pop()!;
    const cell = cells[idx];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (!cell.mine && cell.adjacent === 0) {
      for (const n of neighbors(idx, rows, cols)) {
        if (!cells[n].revealed && !cells[n].flagged) {
          stack.push(n);
        }
      }
    }
  }
}

function checkOutcome(cells: MinesweeperCell[]): "playing" | "won" | "lost" {
  if (cells.some((c) => c.mine && c.revealed)) return "lost";
  if (cells.every((c) => c.mine || c.revealed)) return "won";
  return "playing";
}

export function initialMinesweeper(
  seed = 1,
  rows = 9,
  cols = 9,
  mineCount = 10,
): MinesweeperState {
  const total = rows * cols;
  return {
    rows,
    cols,
    mineCount: Math.min(mineCount, total - 1),
    seed,
    generated: false,
    cells: Array.from({ length: total }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    })),
    outcome: "playing",
  };
}

export function reduceMinesweeper(
  state: MinesweeperState,
  action: MinesweeperAction,
): MinesweeperState {
  if (action.type === "reset") {
    return initialMinesweeper(
      action.seed,
      action.rows ?? state.rows,
      action.cols ?? state.cols,
      action.mineCount ?? state.mineCount,
    );
  }
  if (state.outcome !== "playing") return state;
  const idx = action.index;
  if (idx < 0 || idx >= state.cells.length) return state;

  if (action.type === "flag") {
    const target = state.cells[idx];
    if (target.revealed) return state;
    const nextCells = state.cells.map((c, i) =>
      i === idx ? { ...c, flagged: !c.flagged } : { ...c },
    );
    return { ...state, cells: nextCells };
  }

  if (action.type === "reveal") {
    if (state.cells[idx].flagged || state.cells[idx].revealed) return state;
    const nextCells = state.generated
      ? state.cells.map((c) => ({ ...c }))
      : generateBoard(state.rows, state.cols, state.mineCount, idx, state.seed);

    if (nextCells[idx].mine) {
      for (const c of nextCells) {
        if (c.mine) c.revealed = true;
      }
      return { ...state, generated: true, cells: nextCells, outcome: "lost" };
    }
    floodReveal(nextCells, idx, state.rows, state.cols);
    return {
      ...state,
      generated: true,
      cells: nextCells,
      outcome: checkOutcome(nextCells),
    };
  }

  if (action.type === "chord") {
    const cell = state.cells[idx];
    if (!cell.revealed || cell.adjacent === 0) return state;
    const nbrs = neighbors(idx, state.rows, state.cols);
    const flagCount = nbrs.filter((n) => state.cells[n].flagged).length;
    if (flagCount !== cell.adjacent) return state;

    const nextCells = state.cells.map((c) => ({ ...c }));
    let hitMine = false;
    for (const n of nbrs) {
      if (!nextCells[n].flagged && !nextCells[n].revealed) {
        if (nextCells[n].mine) {
          hitMine = true;
        } else {
          floodReveal(nextCells, n, state.rows, state.cols);
        }
      }
    }
    if (hitMine) {
      for (const c of nextCells) {
        if (c.mine) c.revealed = true;
      }
      return { ...state, cells: nextCells, outcome: "lost" };
    }
    return { ...state, cells: nextCells, outcome: checkOutcome(nextCells) };
  }

  return state;
}

export function statusMinesweeper(state: MinesweeperState): GameStatus {
  return state.outcome;
}
