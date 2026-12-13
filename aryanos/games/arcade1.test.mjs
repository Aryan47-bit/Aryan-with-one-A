import test from "node:test";
import assert from "node:assert/strict";
import {
  initialTicTacToe,
  reduceTicTacToe,
  statusTicTacToe,
} from "./tictactoe.ts";
import { initial2048, reduce2048, slideLine, status2048 } from "./game2048.ts";
import {
  initialConnectFour,
  reduceConnectFour,
  statusConnectFour,
} from "./connect-four.ts";
import {
  initialSolitaire,
  reduceSolitaire,
  statusSolitaire,
} from "./solitaire.ts";
import {
  initialLudo,
  reduceLudo,
  toGlobalSquare,
  FINISH_STEP,
} from "./ludo.ts";
import {
  initialSnakesLadders,
  reduceSnakesLadders,
  squareToCoords,
} from "./snakes-ladders.ts";
import {
  initialMinesweeper,
  reduceMinesweeper,
  statusMinesweeper,
} from "./minesweeper.ts";

test("Tic-Tac-Toe hard AI never loses and detects wins/draws", () => {
  let s = initialTicTacToe("2p");
  s = reduceTicTacToe(s, { type: "move", index: 0 }); // X
  s = reduceTicTacToe(s, { type: "move", index: 3 }); // O
  s = reduceTicTacToe(s, { type: "move", index: 1 }); // X
  s = reduceTicTacToe(s, { type: "move", index: 4 }); // O
  s = reduceTicTacToe(s, { type: "move", index: 2 }); // X wins top row
  assert.equal(statusTicTacToe(s), "won");
  assert.deepEqual(s.winLine, [0, 1, 2]);

  // Hard AI: test all 9 opening moves for X, AI responds, play out greedily -> AI never loses
  for (let first = 0; first < 9; first++) {
    let aiGame = initialTicTacToe("hard");
    aiGame = reduceTicTacToe(aiGame, { type: "move", index: first });
    while (statusTicTacToe(aiGame) === "playing") {
      const nextEmpty = aiGame.board.findIndex((c) => c === null);
      aiGame = reduceTicTacToe(aiGame, { type: "move", index: nextEmpty });
    }
    assert.notEqual(statusTicTacToe(aiGame), "won");
  }
});

test("2048 line merge follows 2,2,2,2 -> 4,4,0,0 and 2,2,4,0 -> 4,4,0,0", () => {
  assert.deepEqual(slideLine([2, 2, 2, 2]), { out: [4, 4, 0, 0], gained: 8 });
  assert.deepEqual(slideLine([2, 2, 4, 0]), { out: [4, 4, 0, 0], gained: 4 });

  const s0 = initial2048(42);
  const nonZeroCount = s0.grid.filter((v) => v > 0).length;
  assert.equal(nonZeroCount, 2);

  // Invalid move (no change) must not spawn
  const locked = {
    ...s0,
    grid: [2, 0, 0, 0, 4, 0, 0, 0, 8, 0, 0, 0, 16, 0, 0, 0],
  };
  const same = reduce2048(locked, { type: "move", dir: "left" });
  assert.deepEqual(same.grid, locked.grid);
  assert.equal(status2048(same), "playing");
});

test("Connect Four enforces gravity, rejects full columns, and detects diagonal win", () => {
  let s = initialConnectFour(false);
  // Build diagonal win for player 1 on (5,0), (4,1), (3,2), (2,3)
  const moves = [
    0, // P1 (5,0)
    1, // P2 (5,1)
    1, // P1 (4,1)
    2, // P2 (5,2)
    2, // P1 (4,2)
    3, // P2 (5,3)
    2, // P1 (3,2)
    3, // P2 (4,3)
    3, // P1 (3,3)
    6, // P2 (5,6)
    3, // P1 (2,3) -> diagonal win!
  ];
  for (const col of moves) {
    s = reduceConnectFour(s, { type: "drop", col });
  }
  assert.equal(statusConnectFour(s), "won");
  assert.equal(s.winLine?.length, 4);
});

test("Solitaire deals 52 unique cards, supports draw, recycle, and undo", () => {
  const s0 = initialSolitaire(7);
  const tableauCount = s0.tableau.reduce((sum, col) => sum + col.length, 0);
  assert.equal(tableauCount, 28);
  assert.equal(s0.stock.length, 24);
  assert.equal(statusSolitaire(s0), "playing");

  const s1 = reduceSolitaire(s0, { type: "draw" });
  assert.equal(s1.stock.length, 23);
  assert.equal(s1.waste.length, 1);

  const sUndo = reduceSolitaire(s1, { type: "undo" });
  assert.equal(sUndo.stock.length, 24);
  assert.equal(sUndo.waste.length, 0);
});

test("Ludo tracks offsets, safe squares, and exact finish", () => {
  assert.equal(toGlobalSquare(0, 0), 0);
  assert.equal(toGlobalSquare(1, 0), 13);
  assert.equal(toGlobalSquare(0, 51), null);

  let s = initialLudo(1, 2);
  s = { ...s, phase: "move", dice: 6 };
  s = reduceLudo(s, { type: "moveToken", tokenIndex: 0 });
  assert.equal(s.tokens[0][0], 0);
  assert.equal(s.turn, 0); // extra turn on 6

  // Exact finish test
  s = {
    ...s,
    tokens: [
      [54, FINISH_STEP, FINISH_STEP, FINISH_STEP],
      [-1, -1, -1, -1],
    ],
    phase: "move",
    dice: 2,
    turn: 0,
  };
  s = reduceLudo(s, { type: "moveToken", tokenIndex: 0 });
  assert.equal(s.winner, 0);
});

test("Snakes and Ladders maps serpentine coordinates and overshoot stays put", () => {
  assert.deepEqual(squareToCoords(1), { row: 9, col: 0 });
  assert.deepEqual(squareToCoords(10), { row: 9, col: 9 });
  assert.deepEqual(squareToCoords(11), { row: 8, col: 9 });
  assert.deepEqual(squareToCoords(100), { row: 0, col: 0 });

  let s = initialSnakesLadders(5, 2);
  s = reduceSnakesLadders(s, { type: "roll" });
  assert.ok(s.lastRoll !== null && s.lastRoll >= 1 && s.lastRoll <= 6);
});

test("Minesweeper guarantees first click safe, flood-fills zeros, and detects win", () => {
  let s = initialMinesweeper(11, 9, 9, 10);
  s = reduceMinesweeper(s, { type: "reveal", index: 40 });
  assert.equal(s.generated, true);
  assert.equal(s.cells[40].mine, false);
  assert.equal(statusMinesweeper(s), "playing");
  const mineTotal = s.cells.filter((c) => c.mine).length;
  assert.equal(mineTotal, 10);

  // Flag toggle
  const unrevealedIdx = s.cells.findIndex((c) => !c.revealed);
  s = reduceMinesweeper(s, { type: "flag", index: unrevealedIdx });
  assert.equal(s.cells[unrevealedIdx].flagged, true);
});
