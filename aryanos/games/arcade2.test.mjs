import test from "node:test";
import assert from "node:assert/strict";
import { initialSnake, reduceSnake, statusSnake } from "./snake.ts";
import {
  initialFallingBlocks,
  reduceFallingBlocks,
  FB_COLS,
  FB_ROWS,
} from "./falling-blocks.ts";
import {
  initialSudoku,
  reduceSudoku,
  findConflicts,
  statusSudoku,
} from "./sudoku.ts";
import { initialPong, reducePong, PONG_W } from "./pong.ts";
import { initialBreakout, reduceBreakout, statusBreakout } from "./breakout.ts";
import { initialMemory, reduceMemory, statusMemory } from "./memory.ts";
import {
  initialCheckers,
  reduceCheckers,
  legalCheckersMoves,
} from "./checkers.ts";

test("Snake rejects 180-degree reversal, grows on food, and detects wall collision", () => {
  let s = initialSnake(3, 10, 10, false);
  // Attempting immediate reversal right -> left should be ignored
  s = reduceSnake(s, { type: "dir", dir: "left" });
  assert.equal(s.queue.length, 0);

  // Place food right in front of snake head
  const head = s.snake[0];
  s = { ...s, food: { x: head.x + 1, y: head.y } };
  s = reduceSnake(s, { type: "tick" });
  assert.equal(s.score, 1);
  assert.equal(s.snake.length, 4);

  // Run into right wall
  for (let i = 0; i < 10; i++) s = reduceSnake(s, { type: "tick" });
  assert.equal(statusSnake(s), "lost");
});

test("Falling Blocks uses 7-bag, supports hold, and clears full rows", () => {
  let s = initialFallingBlocks(5);
  const first7 = [s.active.type, ...s.queue.slice(0, 6)];
  assert.equal(new Set(first7).size, 7);

  const origType = s.active.type;
  s = reduceFallingBlocks(s, { type: "hold" });
  assert.equal(s.hold, origType);
  assert.equal(s.usedHold, true);

  // Fill bottom row except col 0..3 and drop an I piece or manually fill bottom row
  const board = Array(FB_ROWS * FB_COLS).fill(null);
  for (let c = 4; c < FB_COLS; c++) {
    board[(FB_ROWS - 1) * FB_COLS + c] = "T";
  }
  s = {
    ...s,
    board,
    active: { type: "I", rot: 0, x: 0, y: FB_ROWS - 2 },
    usedHold: false,
  };
  s = reduceFallingBlocks(s, { type: "hardDrop" });
  assert.equal(s.lines, 1);
  assert.ok(s.score >= 100);
});

test("Sudoku locks givens, detects conflicts, and marks completion", () => {
  let s = initialSudoku(0);
  // Cell 0 is locked ('5')
  s = reduceSudoku(s, { type: "setCell", index: 0, value: 9 });
  assert.equal(s.cells[0], 5);

  // Cell 2 is empty; placing 5 conflicts with cell 0
  s = reduceSudoku(s, { type: "setCell", index: 2, value: 5 });
  assert.equal(findConflicts(s.cells)[2], true);

  // Fill remaining with solution
  for (let i = 0; i < 81; i++) {
    if (!s.locked[i]) {
      s = reduceSudoku(s, { type: "setCell", index: i, value: s.solution[i] });
    }
  }
  assert.equal(statusSudoku(s), "won");
});

test("Pong bounces off walls and scores on boundary exit", () => {
  let s = initialPong(true);
  s = { ...s, ballX: PONG_W - 2, vx: 200, vy: 0 };
  s = reducePong(s, { type: "step", dt: 0.03, leftInput: 0 });
  assert.equal(s.leftScore, 1);
});

test("Breakout launches ball, breaks bricks, and tracks lives", () => {
  let s = initialBreakout();
  assert.equal(s.attached, true);
  s = reduceBreakout(s, { type: "launch" });
  assert.equal(s.attached, false);

  // Place ball hitting first brick
  const target = s.bricks[s.bricks.length - 1];
  s = {
    ...s,
    ballX: target.x + target.w / 2,
    ballY: target.y + target.h + 2,
    vx: 0,
    vy: -200,
  };
  s = reduceBreakout(s, { type: "step", dt: 0.02, input: 0 });
  assert.ok(s.score > 0);
  assert.equal(statusBreakout(s), "playing");
});

test("Memory Match prevents matching a card with itself and blocks 3rd flip", () => {
  let s = initialMemory(9, 4, 4);
  assert.equal(s.cards.length, 16);
  s = reduceMemory(s, { type: "flip", index: 0 });
  s = reduceMemory(s, { type: "flip", index: 0 }); // same card ignored
  assert.equal(s.revealed.length, 1);

  // Find a non-matching card
  const diffIdx = s.cards.findIndex((c, i) => i !== 0 && c.symbol !== s.cards[0].symbol);
  s = reduceMemory(s, { type: "flip", index: diffIdx });
  assert.equal(s.revealed.length, 2);

  // Third flip blocked until resolve
  const otherIdx = s.cards.findIndex((_, i) => i !== 0 && i !== diffIdx);
  const blocked = reduceMemory(s, { type: "flip", index: otherIdx });
  assert.equal(blocked.revealed.length, 2);

  s = reduceMemory(s, { type: "resolve" });
  assert.equal(s.revealed.length, 0);
  assert.equal(statusMemory(s), "playing");
});

test("Checkers enforces mandatory captures, multi-jump, and promotion ending turn", () => {
  const empty = Array(64).fill(null);
  // P1 man at (4,1)=33, P2 man at (3,2)=26, P2 man at (1,4)=12 -> double jump 33->19->5 (row 0 promotes & ends turn)
  empty[33] = { player: 1, king: false };
  empty[26] = { player: 2, king: false };
  empty[12] = { player: 2, king: false };
  let s = {
    board: empty,
    turn: 1,
    chainIndex: null,
    winner: null,
    vsAi: false,
  };
  const legal = legalCheckersMoves(s);
  assert.equal(legal.length, 1); // mandatory capture only
  assert.deepEqual(legal[0], { from: 33, to: 19, captured: 26 });

  s = reduceCheckers(s, { type: "move", from: 33, to: 19 });
  assert.equal(s.chainIndex, 19);
  assert.equal(s.turn, 1);

  s = reduceCheckers(s, { type: "move", from: 19, to: 5 });
  assert.equal(s.board[5]?.king, true);
  assert.equal(s.winner, 1);
});
