import { shuffle, type GameStatus } from "./shared.ts";

const SYMBOLS = [
  "λ", "∑", "Δ", "Ω", "π", "∞", "⊕", "⊗", "⌘", "★", "♦", "♣", "♠", "♥", "◈", "▲", "●", "■",
];

export interface MemoryCard {
  id: number;
  symbol: string;
  matched: boolean;
}

export interface MemoryState {
  cols: number;
  rows: number;
  cards: MemoryCard[];
  revealed: number[]; // indices currently flipped face-up (0, 1, or 2)
  moves: number;
  won: boolean;
}

export type MemoryAction =
  | { type: "flip"; index: number }
  | { type: "resolve" }
  | { type: "reset"; seed: number; cols?: number; rows?: number };

export function initialMemory(seed = 1, cols = 4, rows = 4): MemoryState {
  const total = cols * rows;
  const pairCount = Math.floor(total / 2);
  const deck: string[] = [];
  for (let i = 0; i < pairCount; i++) {
    const sym = SYMBOLS[i % SYMBOLS.length];
    deck.push(sym, sym);
  }
  const { items } = shuffle(deck, seed);
  return {
    cols,
    rows,
    cards: items.map((symbol, id) => ({ id, symbol, matched: false })),
    revealed: [],
    moves: 0,
    won: false,
  };
}

export function reduceMemory(state: MemoryState, action: MemoryAction): MemoryState {
  if (action.type === "reset") {
    return initialMemory(
      action.seed,
      action.cols ?? state.cols,
      action.rows ?? state.rows,
    );
  }
  if (action.type === "resolve") {
    if (state.revealed.length !== 2) return state;
    const [a, b] = state.revealed;
    const isMatch = state.cards[a].symbol === state.cards[b].symbol;
    const nextCards = state.cards.map((c, idx) =>
      isMatch && (idx === a || idx === b) ? { ...c, matched: true } : c,
    );
    const won = nextCards.every((c) => c.matched);
    return {
      ...state,
      cards: nextCards,
      revealed: [],
      won,
    };
  }

  if (state.won || state.revealed.length >= 2) return state;
  const idx = action.index;
  if (idx < 0 || idx >= state.cards.length) return state;
  if (state.cards[idx].matched || state.revealed.includes(idx)) return state;

  const nextRevealed = [...state.revealed, idx];
  if (nextRevealed.length === 2) {
    const [a, b] = nextRevealed;
    if (state.cards[a].symbol === state.cards[b].symbol) {
      const nextCards = state.cards.map((c, i) =>
        i === a || i === b ? { ...c, matched: true } : c,
      );
      return {
        ...state,
        cards: nextCards,
        revealed: [],
        moves: state.moves + 1,
        won: nextCards.every((c) => c.matched),
      };
    }
    return {
      ...state,
      revealed: nextRevealed,
      moves: state.moves + 1,
    };
  }
  return { ...state, revealed: nextRevealed };
}

export function statusMemory(state: MemoryState): GameStatus {
  return state.won ? "won" : "playing";
}
