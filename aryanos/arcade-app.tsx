import { useState } from "react";
import {
  TicTacToeView,
  Game2048View,
  ConnectFourView,
  SolitaireView,
  LudoView,
  SnakesLaddersView,
  MinesweeperView,
} from "./arcade-ui1";
import {
  SnakeView,
  FallingBlocksView,
  SudokuView,
  PongView,
  BreakoutView,
  MemoryView,
  CheckersView,
} from "./arcade-ui2";

const GAMES = [
  { id: "solitaire", title: "Klondike Solitaire", genre: "Cards", View: SolitaireView },
  { id: "2048", title: "2048", genre: "Puzzle", View: Game2048View },
  { id: "ludo", title: "Ludo", genre: "Board", View: LudoView },
  { id: "snakes", title: "Snakes & Ladders", genre: "Board", View: SnakesLaddersView },
  { id: "tictactoe", title: "Tic-Tac-Toe", genre: "Strategy", View: TicTacToeView },
  { id: "connect4", title: "Connect Four", genre: "Strategy", View: ConnectFourView },
  { id: "minesweeper", title: "Minesweeper", genre: "Logic", View: MinesweeperView },
  { id: "snake", title: "Snake", genre: "Arcade", View: SnakeView },
  { id: "falling-blocks", title: "Falling Blocks", genre: "Arcade", View: FallingBlocksView },
  { id: "sudoku", title: "Sudoku", genre: "Logic", View: SudokuView },
  { id: "pong", title: "Pong", genre: "Arcade", View: PongView },
  { id: "breakout", title: "Breakout", genre: "Arcade", View: BreakoutView },
  { id: "memory", title: "Memory Match", genre: "Puzzle", View: MemoryView },
  { id: "checkers", title: "Checkers", genre: "Board", View: CheckersView },
] as const;

export function ArcadeApp() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");

  const active = GAMES.find((g) => g.id === activeId);
  if (active) {
    const ActiveView = active.View;
    return (
      <div className="arcade-game">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid var(--border)",
            paddingBottom: "8px",
          }}
        >
          <button onClick={() => setActiveId(null)}>← Arcade Hub</button>
          <strong>{active.title}</strong>
        </div>
        <div className="arcade-game-content">
          <ActiveView />
        </div>
      </div>
    );
  }

  const genres = ["All", "Arcade", "Board", "Cards", "Logic", "Puzzle", "Strategy"];
  const visible = GAMES.filter(
    (g) =>
      (genre === "All" || g.genre === genre) &&
      g.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <h2 style={{ margin: 0 }}>Arcade — 14 Classic Games</h2>
        <input
          type="search"
          aria-label="Search games"
          placeholder="Search games..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => setGenre(g)}
            style={{
              background: genre === g ? "var(--surface2)" : undefined,
              borderColor: genre === g ? "var(--accent)" : undefined,
            }}
          >
            {g}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(165px, 1fr))",
          gap: "10px",
        }}
      >
        {visible.map((g) => (
          <button
            key={g.id}
            onClick={() => setActiveId(g.id)}
            style={{
              textAlign: "left",
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              background: "var(--canvas)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <strong style={{ color: "var(--accent)" }}>{g.title}</strong>
            <small style={{ color: "var(--muted)" }}>{g.genre}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
