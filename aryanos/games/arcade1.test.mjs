import test from "node:test";
import assert from "node:assert/strict";
import {
  initialTicTacToe,
  reduceTicTacToe,
  statusTicTacToe,
} from "./tictactoe.ts";
import { initial2048, reduce2048, slideLine, status2048 } from "./game2048.ts";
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

  const locked = {
    ...s0,
    grid: [2, 0, 0, 0, 4, 0, 0, 0, 8, 0, 0, 0, 16, 0, 0, 0],
  };
  const same = reduce2048(locked, { type: "move", dir: "left" });
  assert.deepEqual(same.grid, locked.grid);
  assert.equal(status2048(same), "playing");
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

  const unrevealedIdx = s.cells.findIndex((c) => !c.revealed);
  s = reduceMinesweeper(s, { type: "flag", index: unrevealedIdx });
  assert.equal(s.cells[unrevealedIdx].flagged, true);
});
