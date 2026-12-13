import {useGameSave} from "./game-save";
import { useEffect, useRef, useState } from "react";
import { initialSnake, reduceSnake, statusSnake } from "./games/snake";
import {
  initialFallingBlocks,
  reduceFallingBlocks,
  statusFallingBlocks,
  pieceCells,
  ghostY,
  FB_COLS,
  FB_ROWS,
} from "./games/falling-blocks";
import {
  initialSudoku,
  reduceSudoku,
  findConflicts,
  statusSudoku,
} from "./games/sudoku";
import {
  initialPong,
  reducePong,
  statusPong,
  PONG_W,
  PONG_H,
  PADDLE_W,
  PADDLE_H,
  BALL_R,
} from "./games/pong";
import {
  initialBreakout,
  reduceBreakout,
  statusBreakout,
  BRK_W,
  BRK_H,
  BRK_PADDLE_W,
  BRK_PADDLE_H,
  BRK_BALL_R,
} from "./games/breakout";
import { initialMemory, reduceMemory, statusMemory } from "./games/memory";
import {
  initialCheckers,
  reduceCheckers,
  statusCheckers,
  legalCheckersMoves,
} from "./games/checkers";

import { useOS } from "./session";
import { focus } from "./wm";

function useGameActive() {
  const foreground = useOS(s => focus(s.desk) === "arcade");
  const [visible,setVisible] = useState(!document.hidden && document.hasFocus());
  useEffect(() => {
    const update = () => setVisible(!document.hidden && document.hasFocus());
    document.addEventListener("visibilitychange",update);
    window.addEventListener("blur",update);
    window.addEventListener("focus",update);
    return () => {
      document.removeEventListener("visibilitychange",update);
      window.removeEventListener("blur",update);
      window.removeEventListener("focus",update);
    };
  },[]);
  return visible && foreground;
}
export function SnakeView() {
  const [state, setState] = useGameSave("Snake", () => initialSnake(Date.now() & 0xffff, 16, 16, false));
  const active = useGameActive();
  const [paused, setPaused] = useState(false);
  const st = statusSnake(state);

  useEffect(() => {
    if (!active || paused || st !== "playing") return;
    const id = setInterval(() => setState((s) => reduceSnake(s, { type: "tick" })), 150);
    return () => clearInterval(id);
  }, [active, paused, st]);

  return (
    <div
      tabIndex={0}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(true); }}
      onKeyDown={(e) => {
        const map: Record<string, "up" | "down" | "left" | "right"> = {
          ArrowUp: "up",
          ArrowDown: "down",
          ArrowLeft: "left",
          ArrowRight: "right",
          w: "up",
          s: "down",
          a: "left",
          d: "right",
        };
        if (map[e.key]) {
          e.preventDefault();
          setState((s) => reduceSnake(s, { type: "dir", dir: map[e.key] }));
        }
      }}
      style={{ display: "flex", flexDirection: "column", gap: "8px", outline: "none" }}
    >
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <strong>Score: {state.score}</strong>
        <button onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</button>
        <button onClick={() => { setPaused(false); setState(initialSnake((Date.now() ^ 0x4242) & 0xffff, 16, 16, state.wrap)); }}>
          Reset
        </button>
        <label style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
          <input
            type="checkbox"
            checked={state.wrap}
            onChange={(e) => setState(initialSnake(Date.now() & 0xffff, 16, 16, e.target.checked))}
          />
          Wrap
        </label>
        {st !== "playing" && (
          <strong style={{ color: st === "won" ? "var(--accent)" : "var(--error)" }}>
            {st === "won" ? "Board Cleared!" : "Game Over"}
          </strong>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${state.width}, 16px)`,
          gap: "1px",
          background: "var(--border)",
          padding: "2px",
          width: "fit-content",
        }}
      >
        {Array.from({ length: state.width * state.height }, (_, i) => {
          const x = i % state.width;
          const y = Math.floor(i / state.width);
          const isHead = state.snake[0].x === x && state.snake[0].y === y;
          const isBody = state.snake.some((p) => p.x === x && p.y === y);
          const isFood = state.food.x === x && state.food.y === y;
          return (
            <div
              key={i}
              style={{
                width: "16px",
                height: "16px",
                background: isHead
                  ? "var(--accent)"
                  : isBody
                    ? "var(--surface2)"
                    : isFood
                      ? "var(--amber)"
                      : "var(--canvas)",
              }}
            />
          );
        })}
      </div>
      <div style={{ display: "flex", gap: "6px" }}>
        <button onClick={() => setState((s) => reduceSnake(s, { type: "dir", dir: "left" }))}>←</button>
        <button onClick={() => setState((s) => reduceSnake(s, { type: "dir", dir: "up" }))}>↑</button>
        <button onClick={() => setState((s) => reduceSnake(s, { type: "dir", dir: "down" }))}>↓</button>
        <button onClick={() => setState((s) => reduceSnake(s, { type: "dir", dir: "right" }))}>→</button>
      </div>
    </div>
  );
}

export function FallingBlocksView() {
  const [state, setState] = useGameSave("FallingBlocks", () => initialFallingBlocks(Date.now() & 0xffff));
  const active = useGameActive();
  const [paused, setPaused] = useState(false);
  const st = statusFallingBlocks(state);

  useEffect(() => {
    if (!active || paused || st !== "playing") return;
    const ms = Math.max(120, 650 - (state.level - 1) * 55);
    const id = setInterval(() => setState((s) => reduceFallingBlocks(s, { type: "tick" })), ms);
    return () => clearInterval(id);
  }, [active, paused, st, state.level]);

  const activeSet = new Set(pieceCells(state.active).map(([x, y]) => `${x},${y}`));
  const gy = ghostY(state);
  const ghostSet = new Set(
    pieceCells({ ...state.active, y: gy }).map(([x, y]) => `${x},${y}`),
  );

  return (
    <div
      tabIndex={0}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(true); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setState((s) => reduceFallingBlocks(s, { type: "move", dx: -1 }));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setState((s) => reduceFallingBlocks(s, { type: "move", dx: 1 }));
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setState((s) => reduceFallingBlocks(s, { type: "softDrop" }));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setState((s) => reduceFallingBlocks(s, { type: "rotate", dir: 1 }));
        } else if (e.key === " ") {
          e.preventDefault();
          setState((s) => reduceFallingBlocks(s, { type: "hardDrop" }));
        } else if (e.key.toLowerCase() === "c") {
          setState((s) => reduceFallingBlocks(s, { type: "hold" }));
        }
      }}
      style={{ display: "flex", flexDirection: "column", gap: "8px", outline: "none" }}
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <span>Score: {state.score}</span>
        <span>Lines: {state.lines}</span>
        <span>Lv: {state.level}</span>
        <span>Hold: {state.hold ?? "-"}</span>
        <span>Next: {state.queue[0]}</span>
        <button onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</button>
        <button onClick={() => { setPaused(false); setState(initialFallingBlocks((Date.now() ^ 0x1111) & 0xffff)); }}>
          Reset
        </button>
        {st === "lost" && <strong style={{ color: "var(--error)" }}>Game Over</strong>}
      </div>

      <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", flexWrap: "wrap" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${FB_COLS}, 16px)`,
            gap: "1px",
            background: "var(--border)",
            padding: "2px",
          }}
        >
          {Array.from({ length: FB_ROWS * FB_COLS }, (_, i) => {
            const x = i % FB_COLS;
            const y = Math.floor(i / FB_COLS);
            const key = `${x},${y}`;
            const locked = state.board[i] !== null;
            const isAct = activeSet.has(key);
            const isGhost = !isAct && !locked && ghostSet.has(key);
            return (
              <div
                key={i}
                style={{
                  width: "16px",
                  height: "16px",
                  background: isAct
                    ? "var(--accent)"
                    : locked
                      ? "var(--amber)"
                      : isGhost
                        ? "var(--surface2)"
                        : "var(--canvas)",
                }}
              />
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <button onClick={() => setState((s) => reduceFallingBlocks(s, { type: "move", dx: -1 }))}>← Left</button>
          <button onClick={() => setState((s) => reduceFallingBlocks(s, { type: "move", dx: 1 }))}>→ Right</button>
          <button onClick={() => setState((s) => reduceFallingBlocks(s, { type: "rotate", dir: 1 }))}>↻ Rotate</button>
          <button onClick={() => setState((s) => reduceFallingBlocks(s, { type: "hardDrop" }))}>⤓ Drop</button>
          <button onClick={() => setState((s) => reduceFallingBlocks(s, { type: "hold" }))}>Hold (C)</button>
        </div>
      </div>
    </div>
  );
}

export function SudokuView() {
  const [state, setState] = useGameSave("Sudoku", () => initialSudoku(0));
  const [sel, setSel] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const conflicts = findConflicts(state.cells);
  const st = statusSudoku(state);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <span>Puzzle: {state.puzzleId} ({state.difficulty})</span>
        <button onClick={() => setNoteMode((v) => !v)}>
          Mode: {noteMode ? "Pencil Notes" : "Value"}
        </button>
        <button onClick={() => setState((s) => reduceSudoku(s, { type: "undo" }))} disabled={!state.history.length}>
          Undo
        </button>
        <button
          disabled={sel === null || state.locked[sel]}
          onClick={() => sel !== null && setState((s) => reduceSudoku(s, { type: "hint", index: sel }))}
        >
          Hint Cell
        </button>
        <button onClick={() => setState((s) => reduceSudoku(s, { type: "reset", puzzleIndex: s.puzzleId === "classic-1" ? 1 : 0 }))}>
          Switch Puzzle
        </button>
        {st === "won" && <strong style={{ color: "var(--accent)" }}>Solved!</strong>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 34px)", gap: "1px", width: "fit-content", background: "var(--border)", padding: "2px" }}>
        {state.cells.map((val, i) => {
          const r = Math.floor(i / 9);
          const c = i % 9;
          const isSel = sel === i;
          return (
            <button
              key={i}
              aria-label={`Row ${r + 1} Col ${c + 1}`}
              onClick={() => setSel(i)}
              style={{
                width: "34px",
                height: "34px",
                padding: 0,
                fontSize: val ? "15px" : "9px",
                fontWeight: state.locked[i] ? 700 : 400,
                background: isSel ? "var(--surface2)" : "var(--canvas)",
                color: conflicts[i]
                  ? "var(--error)"
                  : state.locked[i]
                    ? "var(--text)"
                    : "var(--accent)",
                borderRight: c % 3 === 2 && c < 8 ? "2px solid var(--amber)" : "none",
                borderBottom: r % 3 === 2 && r < 8 ? "2px solid var(--amber)" : "none",
              }}
            >
              {val || state.notes[i].join("")}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            disabled={sel === null}
            onClick={() => {
              if (sel === null) return;
              setState((s) =>
                reduceSudoku(s, noteMode ? { type: "toggleNote", index: sel, value: n } : { type: "setCell", index: sel, value: n }),
              );
            }}
          >
            {n}
          </button>
        ))}
        <button
          disabled={sel === null}
          onClick={() => sel !== null && setState((s) => reduceSudoku(s, { type: "setCell", index: sel, value: 0 }))}
        >
          Erase
        </button>
      </div>
    </div>
  );
}

export function PongView() {
  const [state, setState] = useGameSave("Pong", () => initialPong(true));
  const active = useGameActive();
  const [paused, setPaused] = useState(false);
  const inputRef = useRef<-1 | 0 | 1>(0);
  const st = statusPong(state);

  useEffect(() => {
    if (!active || paused || st !== "playing") return;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setState((s) => reducePong(s, { type: "step", dt, leftInput: inputRef.current }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, paused, st]);

  return (
    <div
      tabIndex={0}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) inputRef.current = 0; }}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); inputRef.current = -1; }
        if (e.key === "ArrowDown" || e.key === "s") { e.preventDefault(); inputRef.current = 1; }
      }}
      onKeyUp={() => { inputRef.current = 0; }}
      style={{ display: "flex", flexDirection: "column", gap: "8px", outline: "none" }}
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <strong>You {state.leftScore} — {state.rightScore} AI</strong>
        <button onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</button>
        <button onClick={() => { setPaused(false); setState(initialPong(true)); }}>Reset</button>
        {st !== "playing" && (
          <strong style={{ color: st === "won" ? "var(--accent)" : "var(--error)" }}>
            {st === "won" ? "You won!" : "AI won!"}
          </strong>
        )}
      </div>
      <svg
        aria-label="Pong playfield" width={PONG_W}
        height={PONG_H}
        viewBox={`0 0 ${PONG_W} ${PONG_H}`}
        onPointerDown={(e) => { e.currentTarget.closest<HTMLElement>("[tabindex]")?.focus({preventScroll:true}); }}
        onPointerMove={(e) => {
          const matrix = e.currentTarget.getScreenCTM();
          if (!matrix) return;
          const { y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
          setState((s) => reducePong(s, { type: "setLeftY", y }));
        }}
        className="arcade-playfield"
      >
        <line x1={PONG_W / 2} y1={0} x2={PONG_W / 2} y2={PONG_H} stroke="var(--border)" strokeDasharray="6 6" />
        <rect x={16} y={state.leftY} width={PADDLE_W} height={PADDLE_H} fill="var(--accent)" />
        <rect x={PONG_W - 16 - PADDLE_W} y={state.rightY} width={PADDLE_W} height={PADDLE_H} fill="var(--amber)" />
        <circle cx={state.ballX} cy={state.ballY} r={BALL_R} fill="var(--text)" />
      </svg>
    </div>
  );
}

export function BreakoutView() {
  const [state, setState] = useGameSave("Breakout", () => initialBreakout());
  const active = useGameActive();
  const [paused, setPaused] = useState(false);
  const inputRef = useRef<-1 | 0 | 1>(0);
  const st = statusBreakout(state);

  useEffect(() => {
    if (!active || paused || st !== "playing") return;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setState((s) => reduceBreakout(s, { type: "step", dt, input: inputRef.current }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, paused, st]);

  return (
    <div
      tabIndex={0}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) inputRef.current = 0; }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); inputRef.current = -1; }
        if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); inputRef.current = 1; }
        if (e.key === " ") { e.preventDefault(); setState((s) => reduceBreakout(s, { type: "launch" })); }
      }}
      onKeyUp={() => { inputRef.current = 0; }}
      style={{ display: "flex", flexDirection: "column", gap: "8px", outline: "none" }}
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <span>Score: {state.score}</span>
        <span>Lives: {state.lives}</span>
        {state.attached && <button onClick={() => setState((s) => reduceBreakout(s, { type: "launch" }))}>Launch Ball</button>}
        <button onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</button>
        <button onClick={() => { setPaused(false); setState(initialBreakout()); }}>Reset</button>
        {st !== "playing" && (
          <strong style={{ color: st === "won" ? "var(--accent)" : "var(--error)" }}>
            {st === "won" ? "Cleared!" : "Out of lives!"}
          </strong>
        )}
      </div>
      <svg
        aria-label="Breakout playfield" width={BRK_W}
        height={BRK_H}
        viewBox={`0 0 ${BRK_W} ${BRK_H}`}
        onPointerDown={(e) => { e.currentTarget.closest<HTMLElement>("[tabindex]")?.focus({preventScroll:true}); }}
        onPointerMove={(e) => {
          const matrix = e.currentTarget.getScreenCTM();
          if (!matrix) return;
          const { x } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
          setState((s) => reduceBreakout(s, { type: "setPaddle", x }));
        }}
        onClick={() => setState((s) => reduceBreakout(s, { type: "launch" }))}
        className="arcade-playfield"
      >
        {state.bricks.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={2} fill={b.hp > 1 ? "var(--amber)" : "var(--accent)"} />
        ))}
        <rect x={state.paddleX} y={BRK_H - 28} width={BRK_PADDLE_W} height={BRK_PADDLE_H} rx={3} fill="var(--text)" />
        <circle cx={state.ballX} cy={state.ballY} r={BRK_BALL_R} fill="var(--accent)" />
      </svg>
    </div>
  );
}

export function MemoryView() {
  const [state, setState] = useGameSave("Memory", () => initialMemory(Date.now() & 0xffff, 4, 4));
  const st = statusMemory(state);

  useEffect(() => {
    if (state.revealed.length !== 2) return;
    const id = setTimeout(() => setState((s) => reduceMemory(s, { type: "resolve" })), 650);
    return () => clearTimeout(id);
  }, [state.revealed]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <span>Moves: {state.moves}</span>
        <button onClick={() => setState(initialMemory((Date.now() ^ 0x8888) & 0xffff, 4, 4))}>Reset</button>
        {st === "won" && <strong style={{ color: "var(--accent)" }}>All pairs matched!</strong>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${state.cols}, 54px)`, gap: "6px" }}>
        {state.cards.map((c, idx) => {
          const open = c.matched || state.revealed.includes(idx);
          return (
            <button
              key={c.id}
              aria-label={open ? `Card ${idx + 1}: ${c.symbol}` : `Hidden card ${idx + 1}`}
              onClick={() => setState((s) => reduceMemory(s, { type: "flip", index: idx }))}
              style={{
                width: "54px",
                height: "54px",
                fontSize: "20px",
                background: c.matched ? "var(--surface2)" : "var(--canvas)",
                color: open ? "var(--accent)" : "var(--muted)",
                borderColor: c.matched ? "var(--accent)" : undefined,
              }}
            >
              {open ? c.symbol : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CheckersView() {
  const [state, setState] = useGameSave("Checkers", () => initialCheckers(true));
  const [selected, setSelected] = useState<number | null>(null);
  const legal = legalCheckersMoves(state);
  const st = statusCheckers(state);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={() => { setSelected(null); setState(initialCheckers(!state.vsAi)); }}>
          Mode: {state.vsAi ? "vs AI" : "2 Players"}
        </button>
        <button onClick={() => { setSelected(null); setState(initialCheckers(state.vsAi)); }}>Reset</button>
        <span style={{ color: "var(--accent)", fontSize: "13px" }}>
          {st === "playing"
            ? `Player ${state.turn}'s turn${state.chainIndex !== null ? " (continue jump)" : ""}`
            : `Player ${state.winner} wins!`}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 36px)", gap: "1px", width: "fit-content", border: "1px solid var(--border)" }}>
        {state.board.map((piece, idx) => {
          const r = Math.floor(idx / 8);
          const c = idx % 8;
          const dark = (r + c) % 2 === 1;
          const isTarget = selected !== null && legal.some((m) => m.from === selected && m.to === idx);
          const isSelectable = legal.some((m) => m.from === idx);
          return (
            <button
              key={idx}
              aria-label={`Square ${r + 1},${c + 1}`}
              disabled={!dark}
              onClick={() => {
                if (selected !== null && isTarget) {
                  setState((s) => reduceCheckers(s, { type: "move", from: selected, to: idx }));
                  setSelected(null);
                } else if (isSelectable) {
                  setSelected(idx);
                } else {
                  setSelected(null);
                }
              }}
              style={{
                width: "36px",
                height: "36px",
                padding: 0,
                background: isTarget
                  ? "var(--surface2)"
                  : dark
                    ? "var(--canvas)"
                    : "var(--surface)",
                border: selected === idx ? "2px solid var(--accent)" : "none",
                color: piece?.player === 1 ? "var(--accent)" : "var(--amber)",
                fontWeight: 700,
              }}
            >
              {piece ? (piece.king ? "♔" : "●") : isTarget ? "·" : ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}

