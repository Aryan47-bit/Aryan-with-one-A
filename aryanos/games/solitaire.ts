import { shuffle, type GameStatus } from "./shared.ts";

export type Suit = "S" | "H" | "D" | "C";
export interface Card {
  suit: Suit;
  rank: number; // 1=A .. 13=K
  faceUp: boolean;
}

export interface SolitaireSnapshot {
  stock: Card[];
  waste: Card[];
  foundations: Card[][];
  tableau: Card[][];
  moves: number;
}

export interface SolitaireState extends SolitaireSnapshot {
  seed: number;
  drawCount: 1 | 3;
  history: SolitaireSnapshot[];
}

export type SolitaireAction =
  | { type: "draw" }
  | { type: "wasteToFoundation" }
  | { type: "wasteToTableau"; col: number }
  | { type: "tableauToFoundation"; col: number }
  | { type: "tableauToTableau"; fromCol: number; cardIndex: number; toCol: number }
  | { type: "undo" }
  | { type: "reset"; seed: number; drawCount?: 1 | 3 };

const SUITS: Suit[] = ["S", "H", "D", "C"];

export function isRed(suit: Suit): boolean {
  return suit === "H" || suit === "D";
}

function cloneSnap(s: SolitaireSnapshot): SolitaireSnapshot {
  return {
    stock: s.stock.map((c) => ({ ...c })),
    waste: s.waste.map((c) => ({ ...c })),
    foundations: s.foundations.map((f) => f.map((c) => ({ ...c }))),
    tableau: s.tableau.map((t) => t.map((c) => ({ ...c }))),
    moves: s.moves,
  };
}

export function canPlaceOnFoundation(card: Card, foundation: Card[]): boolean {
  if (foundation.length === 0) return card.rank === 1;
  const top = foundation[foundation.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canPlaceOnTableau(card: Card, column: Card[]): boolean {
  if (column.length === 0) return card.rank === 13;
  const top = column[column.length - 1];
  return top.faceUp && isRed(card.suit) !== isRed(top.suit) && card.rank === top.rank - 1;
}

export function initialSolitaire(seed = 1, drawCount: 1 | 3 = 1): SolitaireState {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ suit, rank, faceUp: false });
    }
  }
  const { items } = shuffle(deck, seed);
  const tableau: Card[][] = Array.from({ length: 7 }, () => []);
  let idx = 0;
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = { ...items[idx++], faceUp: row === col };
      tableau[col].push(card);
    }
  }
  const stock = items.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return {
    seed,
    drawCount,
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
    history: [],
  };
}

function pushHistory(state: SolitaireState): SolitaireSnapshot[] {
  return [...state.history, cloneSnap(state)].slice(-50);
}

export function reduceSolitaire(
  state: SolitaireState,
  action: SolitaireAction,
): SolitaireState {
  if (action.type === "reset") return initialSolitaire(action.seed, action.drawCount ?? state.drawCount);
  if (action.type === "undo") {
    if (state.history.length === 0) return state;
    const prev = state.history[state.history.length - 1];
    return {
      ...state,
      ...cloneSnap(prev),
      history: state.history.slice(0, -1),
    };
  }

  if (action.type === "draw") {
    const snap = cloneSnap(state);
    if (snap.stock.length > 0) {
      const n = Math.min(state.drawCount, snap.stock.length);
      for (let i = 0; i < n; i++) {
        const top = { ...snap.stock[snap.stock.length - 1], faceUp: true };
        snap.stock = snap.stock.slice(0, -1);
        snap.waste = [...snap.waste, top];
      }
    } else if (snap.waste.length > 0) {
      snap.stock = [...snap.waste].reverse().map((c) => ({ ...c, faceUp: false }));
      snap.waste = [];
    } else {
      return state;
    }
    snap.moves += 1;
    return { ...state, ...snap, history: pushHistory(state) };
  }

  if (action.type === "wasteToFoundation") {
    if (state.waste.length === 0) return state;
    const card = state.waste[state.waste.length - 1];
    const fIdx = SUITS.indexOf(card.suit);
    if (!canPlaceOnFoundation(card, state.foundations[fIdx])) return state;
    const snap = cloneSnap(state);
    snap.waste.pop();
    snap.foundations[fIdx].push({ ...card, faceUp: true });
    snap.moves += 1;
    return { ...state, ...snap, history: pushHistory(state) };
  }

  if (action.type === "wasteToTableau") {
    if (state.waste.length === 0) return state;
    const col = action.col;
    if (col < 0 || col > 6) return state;
    const card = state.waste[state.waste.length - 1];
    if (!canPlaceOnTableau(card, state.tableau[col])) return state;
    const snap = cloneSnap(state);
    snap.waste.pop();
    snap.tableau[col].push({ ...card, faceUp: true });
    snap.moves += 1;
    return { ...state, ...snap, history: pushHistory(state) };
  }

  if (action.type === "tableauToFoundation") {
    const col = action.col;
    if (col < 0 || col > 6 || state.tableau[col].length === 0) return state;
    const card = state.tableau[col][state.tableau[col].length - 1];
    const fIdx = SUITS.indexOf(card.suit);
    if (!canPlaceOnFoundation(card, state.foundations[fIdx])) return state;
    const snap = cloneSnap(state);
    snap.tableau[col].pop();
    if (snap.tableau[col].length > 0) {
      snap.tableau[col][snap.tableau[col].length - 1].faceUp = true;
    }
    snap.foundations[fIdx].push({ ...card, faceUp: true });
    snap.moves += 1;
    return { ...state, ...snap, history: pushHistory(state) };
  }

  if (action.type === "tableauToTableau") {
    const { fromCol, cardIndex, toCol } = action;
    if (
      fromCol < 0 ||
      fromCol > 6 ||
      toCol < 0 ||
      toCol > 6 ||
      fromCol === toCol
    ) {
      return state;
    }
    const sourceCol = state.tableau[fromCol];
    if (cardIndex < 0 || cardIndex >= sourceCol.length) return state;
    const moving = sourceCol[cardIndex];
    if (!moving.faceUp) return state;
    if (!canPlaceOnTableau(moving, state.tableau[toCol])) return state;

    const snap = cloneSnap(state);
    const slice = snap.tableau[fromCol].splice(cardIndex);
    snap.tableau[toCol].push(...slice);
    if (snap.tableau[fromCol].length > 0) {
      snap.tableau[fromCol][snap.tableau[fromCol].length - 1].faceUp = true;
    }
    snap.moves += 1;
    return { ...state, ...snap, history: pushHistory(state) };
  }

  return state;
}

export function statusSolitaire(state: SolitaireState): GameStatus {
  const total = state.foundations.reduce((sum, f) => sum + f.length, 0);
  return total === 52 ? "won" : "playing";
}
