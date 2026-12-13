import { useGameSave } from "./game-save";
import { useState } from "react";
import {
  initialTicTacToe,
  reduceTicTacToe,
  statusTicTacToe,
  type Difficulty,
} from "./games/tictactoe";
import { initial2048, reduce2048, status2048 } from "./games/game2048";
import {
  initialSnakesLadders,
  reduceSnakesLadders,
  LADDERS,
  SNAKES,
} from "./games/snakes-ladders";
import {
  initialMinesweeper,
  reduceMinesweeper,
  statusMinesweeper,
} from "./games/minesweeper";

export function TicTacToeView() {
  const [state, setState] = useGameSave("TicTacToe", () => initialTicTacToe("hard"));
  const st = statusTicTacToe(state);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <select
          aria-label="Tic-Tac-Toe Mode"
          value={state.mode}
          onChange={(e) =>
            setState(reduceTicTacToe(state, { type: "reset", mode: e.target.value as Difficulty }))
          }
        >
          <option value="hard">vs Hard AI</option>
          <option value="easy">vs Easy AI</option>
          <option value="2p">2 Players</option>
        </select>
        <button onClick={() => setState(reduceTicTacToe(state, { type: "reset" }))}>
          Reset
        </button>
        <span style={{ color: "var(--accent)", fontSize: "13px" }}>
          {st === "playing"
            ? `Turn: ${state.turn}`
            : state.winner === "draw"
              ? "Draw!"
              : `${state.winner} wins!`}
        </span>
      </div>
      <div
        role="grid"
        aria-label="Tic-Tac-Toe board"
        style={{ display: "grid", gridTemplateColumns: "repeat(3, 64px)", gap: "6px" }}
      >
        {state.board.map((cell, i) => {
          const highlight = state.winLine?.includes(i);
          return (
            <button
              key={i}
              aria-label={`Cell ${i + 1}: ${cell ?? "empty"}`}
              onClick={() => setState((s) => reduceTicTacToe(s, { type: "move", index: i }))}
              style={{
                width: "64px",
                height: "64px",
                fontSize: "24px",
                fontWeight: 700,
                background: highlight ? "var(--surface2)" : "var(--canvas)",
                border: `1px solid ${highlight ? "var(--accent)" : "var(--border)"}`,
                color: cell === "X" ? "var(--accent)" : "var(--amber)",
                borderRadius: "6px",
              }}
            >
              {cell ?? ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Game2048View() {
  const [state, setState] = useGameSave("2048", () => initial2048(Date.now() & 0xffff));
  const st = status2048(state);
  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        const map: Record<string, "up" | "down" | "left" | "right"> = {
          ArrowUp: "up",
          ArrowDown: "down",
          ArrowLeft: "left",
          ArrowRight: "right",
        };
        if (map[e.key]) {
          e.preventDefault();
          setState((s) => reduce2048(s, { type: "move", dir: map[e.key] }));
        }
      }}
      style={{ display: "flex", flexDirection: "column", gap: "10px", outline: "none" }}
    >
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <strong>Score: {state.score}</strong>
        <button onClick={() => setState((s) => reduce2048(s, { type: "undo" }))} disabled={!state.prev}>
          Undo
        </button>
        <button onClick={() => setState(initial2048((Date.now() ^ 0x5a5a) & 0xffff))}>
          New Game
        </button>
        {st === "won" && (
          <button onClick={() => setState((s) => reduce2048(s, { type: "continue" }))}>
            Keep Playing
          </button>
        )}
        {st !== "playing" && (
          <span style={{ color: st === "won" ? "var(--accent)" : "var(--error)" }}>
            {st === "won" ? "You reached 2048!" : "No moves left!"}
          </span>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 60px)",
          gap: "6px",
          background: "var(--canvas)",
          padding: "8px",
          borderRadius: "6px",
          width: "fit-content",
          border: "1px solid var(--border)",
        }}
      >
        {state.grid.map((v, i) => (
          <div
            key={i}
            style={{
              width: "60px",
              height: "60px",
              display: "grid",
              placeItems: "center",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: v >= 1024 ? "16px" : "20px",
              background: v === 0 ? "var(--surface)" : "var(--surface2)",
              color: v >= 8 ? "var(--amber)" : "var(--accent)",
              border: "1px solid var(--border)",
            }}
          >
            {v || ""}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "6px" }}>
        <button onClick={() => setState((s) => reduce2048(s, { type: "move", dir: "left" }))}>←</button>
        <button onClick={() => setState((s) => reduce2048(s, { type: "move", dir: "up" }))}>↑</button>
        <button onClick={() => setState((s) => reduce2048(s, { type: "move", dir: "down" }))}>↓</button>
        <button onClick={() => setState((s) => reduce2048(s, { type: "move", dir: "right" }))}>→</button>
      </div>
    </div>
  );
}

export function SnakesLaddersView() {
  const [state, setState] = useGameSave("SnakesLadders", () => initialSnakesLadders(Date.now() & 0xffff, 2));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <button
          disabled={state.winner !== null}
          onClick={() => setState((s) => reduceSnakesLadders(s, { type: "roll" }))}
        >
          Roll Dice
        </button>
        <button onClick={() => setState(initialSnakesLadders((Date.now() ^ 0x7777) & 0xffff, 2))}>
          Reset
        </button>
        {state.lastRoll !== null && <strong>Last roll: {state.lastRoll}</strong>}
      </div>
      <p style={{ margin: 0, fontSize: "13px", color: "var(--amber)" }}>{state.log}</p>
      <div style={{ display: "flex", gap: "12px" }}>
        {state.positions.map((pos, i) => (
          <span key={i} style={{ color: i === 0 ? "var(--accent)" : "var(--amber)" }}>
            P{i + 1}: Square {pos}/100
          </span>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(10, 32px)",
          gap: "2px",
          fontSize: "10px",
        }}
      >
        {Array.from({ length: 100 }, (_, visualIdx) => {
          const r = Math.floor(visualIdx / 10);
          const c = visualIdx % 10;
          const rowFromBottom = 9 - r;
          const sq = rowFromBottom % 2 === 0 ? rowFromBottom * 10 + c + 1 : rowFromBottom * 10 + (9 - c) + 1;
          const hasP1 = state.positions[0] === sq;
          const hasP2 = state.positions[1] === sq;
          const isLadder = LADDERS[sq] !== undefined;
          const isSnake = SNAKES[sq] !== undefined;
          return (
            <div
              key={sq}
              style={{
                width: "32px",
                height: "32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid var(--border)",
                background: hasP1 || hasP2 ? "var(--surface2)" : "var(--canvas)",
                color: isLadder ? "var(--accent)" : isSnake ? "var(--error)" : "var(--muted)",
              }}
            >
              <span>{sq}</span>
              {(hasP1 || hasP2) && (
                <strong style={{ fontSize: "9px", color: "var(--text)" }}>
                  {hasP1 ? "P1" : ""}{hasP2 ? "P2" : ""}
                </strong>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MinesweeperView() {
  const [state, setState] = useGameSave("Minesweeper", () => initialMinesweeper(Date.now() & 0xffff, 9, 9, 10));
  const [flagMode, setFlagMode] = useState(false);
  const st = statusMinesweeper(state);
  const flagsLeft = state.mineCount - state.cells.filter((c) => c.flagged).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <span>Mines left: {flagsLeft}</span>
        <button onClick={() => setFlagMode((v) => !v)}>
          Mode: {flagMode ? "Flag" : "Reveal"}
        </button>
        <button onClick={() => setState(initialMinesweeper((Date.now() ^ 0x9999) & 0xffff, 9, 9, 10))}>
          Reset
        </button>
        {st !== "playing" && (
          <strong style={{ color: st === "won" ? "var(--accent)" : "var(--error)" }}>
            {st === "won" ? "Cleared!" : "Hit a mine!"}
          </strong>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${state.cols}, 30px)`,
          gap: "2px",
          width: "fit-content",
        }}
      >
        {state.cells.map((cell, i) => (
          <button
            key={i}
            aria-label={`Cell ${i}`}
            onClick={() => {
              if (flagMode) {
                setState((s) => reduceMinesweeper(s, { type: "flag", index: i }));
              } else if (cell.revealed && cell.adjacent > 0) {
                setState((s) => reduceMinesweeper(s, { type: "chord", index: i }));
              } else {
                setState((s) => reduceMinesweeper(s, { type: "reveal", index: i }));
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setState((s) => reduceMinesweeper(s, { type: "flag", index: i }));
            }}
            style={{
              width: "30px",
              height: "30px",
              padding: 0,
              fontSize: "13px",
              fontWeight: 700,
              background: cell.revealed ? "var(--surface)" : "var(--surface2)",
              color: cell.mine
                ? "var(--error)"
                : cell.flagged
                  ? "var(--amber)"
                  : "var(--accent)",
            }}
          >
            {cell.revealed
              ? cell.mine
                ? "*"
                : cell.adjacent || ""
              : cell.flagged
                ? "F"
                : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
