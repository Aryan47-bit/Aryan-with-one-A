import {useGameSave} from "./game-save";
import { useState } from "react";
import {
  initialTicTacToe,
  reduceTicTacToe,
  statusTicTacToe,
  type Difficulty,
} from "./games/tictactoe";
import { initial2048, reduce2048, status2048 } from "./games/game2048";
import {
  initialConnectFour,
  reduceConnectFour,
  statusConnectFour,
  COLS,
  ROWS,
} from "./games/connect-four";
import {
  initialSolitaire,
  reduceSolitaire,
  statusSolitaire,
  isRed,
  type Card,
} from "./games/solitaire";
import {
  initialLudo,
  reduceLudo,
  legalTokens,
  FINISH_STEP,
} from "./games/ludo";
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

const RANK_LABELS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUIT_SYMBOLS: Record<string, string> = { S: "♠", H: "♥", D: "♦", C: "♣" };

function cardText(c: Card) {
  return `${RANK_LABELS[c.rank]}${SUIT_SYMBOLS[c.suit]}`;
}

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

export function ConnectFourView() {
  const [state, setState] = useGameSave("ConnectFour", () => initialConnectFour(true));
  const st = statusConnectFour(state);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={() => setState(initialConnectFour(!state.vsAi))}
        >
          Mode: {state.vsAi ? "vs AI" : "2 Players"}
        </button>
        <button onClick={() => setState(initialConnectFour(state.vsAi))}>Reset</button>
        <span style={{ color: "var(--accent)", fontSize: "13px" }}>
          {st === "playing"
            ? `Player ${state.turn}'s turn`
            : state.winner === "draw"
              ? "Draw!"
              : `Player ${state.winner} wins!`}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 42px)`, gap: "4px" }}>
        {Array.from({ length: COLS }, (_, c) => (
          <button
            key={`drop-${c}`}
            aria-label={`Drop in column ${c + 1}`}
            onClick={() => setState((s) => reduceConnectFour(s, { type: "drop", col: c }))}
            style={{ padding: "4px", fontSize: "12px" }}
          >
            ↓{c + 1}
          </button>
        ))}
        {Array.from({ length: ROWS * COLS }, (_, idx) => {
          const val = state.board[idx];
          const win = state.winLine?.includes(idx);
          return (
            <div
              key={idx}
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                border: `2px solid ${win ? "var(--text)" : "var(--border)"}`,
                background:
                  val === 1
                    ? "var(--accent)"
                    : val === 2
                      ? "var(--amber)"
                      : "var(--canvas)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function SolitaireView() {
  const [state, setState] = useGameSave("Solitaire", () => initialSolitaire(Date.now() & 0xffff));
  const [selected, setSelected] = useState<
    { from: "waste" } | { from: "tableau"; col: number; idx: number } | null
  >(null);
  const st = statusSolitaire(state);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <span>Moves: {state.moves}</span>
        <button onClick={() => { setSelected(null); setState((s) => reduceSolitaire(s, { type: "reset", seed: Date.now() & 0xffff, drawCount: s.drawCount === 1 ? 3 : 1 })); }}>
          Draw: {state.drawCount}
        </button>
        <button onClick={() => { setSelected(null); setState((s) => reduceSolitaire(s, { type: "undo" })); }} disabled={!state.history.length}>
          Undo
        </button>
        <button onClick={() => { setSelected(null); setState(initialSolitaire((Date.now() ^ 0x1234) & 0xffff)); }}>
          New Deal
        </button>
        {st === "won" && <strong style={{ color: "var(--accent)" }}>You won Klondike!</strong>}
      </div>

      <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
        <button
          onClick={() => {
            setSelected(null);
            setState((s) => reduceSolitaire(s, { type: "draw" }));
          }}
          style={{ minWidth: "60px", height: "44px" }}
        >
          Stock ({state.stock.length})
        </button>
        <button
          onClick={() => {
            if (!state.waste.length) return;
            setSelected({ from: "waste" });
          }}
          onDoubleClick={() => {
            setSelected(null);
            setState((s) => reduceSolitaire(s, { type: "wasteToFoundation" }));
          }}
          style={{
            minWidth: "60px",
            height: "44px",
            borderColor: selected?.from === "waste" ? "var(--accent)" : undefined,
            color: state.waste.length && isRed(state.waste[state.waste.length - 1].suit) ? "var(--error)" : "var(--text)",
          }}
        >
          {state.waste.length ? cardText(state.waste[state.waste.length - 1]) : "Waste"}
        </button>

        <div style={{ display: "flex", gap: "6px" }}>
          {state.foundations.map((f, i) => (
            <button
              key={i}
              onClick={() => {
                if (selected?.from === "waste") {
                  setState((s) => reduceSolitaire(s, { type: "wasteToFoundation" }));
                } else if (selected?.from === "tableau") {
                  setState((s) => reduceSolitaire(s, { type: "tableauToFoundation", col: selected.col }));
                }
                setSelected(null);
              }}
              style={{ minWidth: "52px", height: "44px" }}
            >
              {f.length ? cardText(f[f.length - 1]) : `F${i + 1}`}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(46px, 1fr))", gap: "6px" }}>
        {state.tableau.map((col, colIdx) => (
          <div key={colIdx} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            <button
              onClick={() => {
                if (selected?.from === "waste") {
                  setState((s) => reduceSolitaire(s, { type: "wasteToTableau", col: colIdx }));
                  setSelected(null);
                } else if (selected?.from === "tableau" && selected.col !== colIdx) {
                  setState((s) =>
                    reduceSolitaire(s, {
                      type: "tableauToTableau",
                      fromCol: selected.col,
                      cardIndex: selected.idx,
                      toCol: colIdx,
                    }),
                  );
                  setSelected(null);
                }
              }}
              style={{ fontSize: "11px", padding: "2px" }}
            >
              Col {colIdx + 1}
            </button>
            {col.map((c, cardIdx) => {
              const isSel = selected?.from === "tableau" && selected.col === colIdx && selected.idx === cardIdx;
              return (
                <button
                  key={cardIdx}
                  disabled={!c.faceUp}
                  onClick={() => {
                    if (!selected) {
                      setSelected({ from: "tableau", col: colIdx, idx: cardIdx });
                    } else if (selected.from === "waste") {
                      setState((s) => reduceSolitaire(s, { type: "wasteToTableau", col: colIdx }));
                      setSelected(null);
                    } else if (selected.from === "tableau") {
                      if (selected.col === colIdx && selected.idx === cardIdx) {
                        setSelected(null);
                      } else {
                        setState((s) =>
                          reduceSolitaire(s, {
                            type: "tableauToTableau",
                            fromCol: selected.col,
                            cardIndex: selected.idx,
                            toCol: colIdx,
                          }),
                        );
                        setSelected(null);
                      }
                    }
                  }}
                  style={{
                    padding: "4px 2px",
                    fontSize: "12px",
                    borderColor: isSel ? "var(--accent)" : undefined,
                    color: !c.faceUp ? "var(--muted)" : isRed(c.suit) ? "var(--error)" : "var(--text)",
                  }}
                >
                  {c.faceUp ? cardText(c) : "??"}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function LudoView() {
  const [state, setState] = useGameSave("Ludo", () => initialLudo(Date.now() & 0xffff, 2));
  const legal = legalTokens(state);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <button
          disabled={state.phase !== "roll" || state.winner !== null}
          onClick={() => setState((s) => reduceLudo(s, { type: "roll" }))}
        >
          Roll Dice
        </button>
        <select
          aria-label="Ludo Players"
          value={state.playerCount}
          onChange={(e) => setState(initialLudo(Date.now() & 0xffff, Number(e.target.value)))}
        >
          <option value={2}>2 Players</option>
          <option value={3}>3 Players</option>
          <option value={4}>4 Players</option>
        </select>
        <button onClick={() => setState(initialLudo((Date.now() ^ 0x3333) & 0xffff, state.playerCount))}>
          Reset
        </button>
        {state.dice !== null && <strong>Dice: {state.dice}</strong>}
      </div>
      <p style={{ margin: 0, fontSize: "13px", color: "var(--amber)" }}>{state.log}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px" }}>
        {state.tokens.map((pTokens, pIdx) => (
          <div
            key={pIdx}
            style={{
              padding: "8px",
              borderRadius: "6px",
              border: `1px solid ${state.turn === pIdx ? "var(--accent)" : "var(--border)"}`,
              background: "var(--canvas)",
            }}
          >
            <strong>Player {pIdx + 1}</strong>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginTop: "6px" }}>
              {pTokens.map((pos, tIdx) => {
                const canMove = state.turn === pIdx && legal.includes(tIdx);
                return (
                  <button
                    key={tIdx}
                    disabled={!canMove}
                    onClick={() => setState((s) => reduceLudo(s, { type: "moveToken", tokenIndex: tIdx }))}
                    style={{
                      fontSize: "12px",
                      borderColor: canMove ? "var(--accent)" : undefined,
                    }}
                  >
                    T{tIdx + 1}: {pos === -1 ? "Yard" : pos === FINISH_STEP ? "Home" : pos}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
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
